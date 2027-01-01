// SDF modelling + surface-nets mesher for characters and props.
#pragma once
#include <glm/glm.hpp>
#include <glm/gtc/matrix_transform.hpp>
#include <glm/gtc/quaternion.hpp>
#include <glm/gtx/quaternion.hpp>
#include <vector>
#include <cmath>
#include <cstring>
#include <cstdio>
#include <cstdlib>
#include <functional>
#include <algorithm>
#include <array>
#include <map>
#include <string>
using namespace glm;
struct Vtx { vec3 p, n, r; float m, ao; vec4 bi, bw; };
struct MeshData { std::vector<Vtx> v; std::vector<unsigned> i; };
inline float hsh(int x, int y, int z) { unsigned h = x * 374761393u + y * 668265263u + z * 2147483647u; h = (h ^ (h >> 13)) * 1274126177u; h ^= h >> 16; return (h & 0xffffff) / 16777215.f; }
inline float vn(vec3 p) { vec3 f = floor(p), u = p - f; u = u * u * (3.f - 2.f * u); int X = f.x, Y = f.y, Z = f.z; auto l = [](float a, float b, float t) { return a + (b - a) * t; };
  return l(l(l(hsh(X, Y, Z), hsh(X + 1, Y, Z), u.x), l(hsh(X, Y + 1, Z), hsh(X + 1, Y + 1, Z), u.x), u.y), l(l(hsh(X, Y, Z + 1), hsh(X + 1, Y, Z + 1), u.x), l(hsh(X, Y + 1, Z + 1), hsh(X + 1, Y + 1, Z + 1), u.x), u.y), u.z); }
inline float fbm(vec3 p, int o = 4) { float a = .5, s = 0; for (int k = 0; k < o; k++) { s += a * vn(p); p = p * 2.03f + 7.1f; a *= .5; } return s; }
inline float ss(float a, float b, float x) { x = clamp((x - a) / (b - a), 0.f, 1.f); return x * x * (3 - 2 * x); }
inline float smin(float a, float b, float k) { float h = max(k - std::abs(a - b), 0.f) / k; return min(a, b) - h * h * k * .25f; }
inline float smax(float a, float b, float k) { return -smin(-a, -b, k); }
inline float sSph(vec3 p, vec3 c, float r) { return length(p - c) - r; }
inline float sEll(vec3 p, vec3 c, vec3 r) { p -= c; float k0 = length(p / r), k1 = length(p / (r * r)); return k1 < 1e-6f ? -min(r.x, min(r.y, r.z)) : k0 * (k0 - 1) / k1; }
inline float sCap(vec3 p, vec3 a, vec3 b, float ra, float rb) { vec3 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.f, 1.f); return length(pa - ba * h) - mix(ra, rb, h); }
inline float sBox(vec3 p, vec3 c, vec3 b, float r = 0) { vec3 q = abs(p - c) - b + r; return length(max(q, vec3(0))) + min(max(q.x, max(q.y, q.z)), 0.f) - r; }
inline float sCyl(vec3 p, vec3 c, float r, float h, float rd = 0) { p -= c; vec2 d = vec2(length(vec2(p.x, p.z)) - r + rd, std::abs(p.y) - h + rd); return min(max(d.x, d.y), 0.f) + length(max(d, vec2(0))) - rd; }
inline float sTor(vec3 p, vec3 c, float R, float r) { p -= c; return length(vec2(length(vec2(p.x, p.z)) - R, p.y)) - r; }

template <class F, class M, class B> MeshData mesher(F f, M mat, B bones, vec3 lo, vec3 hi, float cell, float aoR = .05f) {
  ivec3 n = ivec3(ceil((hi - lo) / cell)) + 1; std::vector<float> g((size_t)n.x * n.y * n.z);
  auto id = [&](int x, int y, int z) { return ((size_t)z * n.y + y) * n.x + x; };
#pragma omp parallel for schedule(dynamic)
  for (int z = 0; z < n.z; z++) for (int y = 0; y < n.y; y++) for (int x = 0; x < n.x; x++) g[id(x, y, z)] = f(lo + vec3(x, y, z) * cell);
  MeshData o; std::vector<int> ix(g.size(), -1);
  for (int z = 0; z < n.z - 1; z++) for (int y = 0; y < n.y - 1; y++) for (int x = 0; x < n.x - 1; x++) {
    float c[8]; int k = 0, mk = 0; for (int dz = 0; dz < 2; dz++) for (int dy = 0; dy < 2; dy++) for (int dx = 0; dx < 2; dx++, k++) { c[k] = g[id(x + dx, y + dy, z + dz)]; if (c[k] < 0) mk |= 1 << k; }
    if (mk == 0 || mk == 255) continue;
    vec3 s(0); int cnt = 0; static const int E[12][2] = {{0, 1}, {2, 3}, {4, 5}, {6, 7}, {0, 2}, {1, 3}, {4, 6}, {5, 7}, {0, 4}, {1, 5}, {2, 6}, {3, 7}};
    for (auto &e : E) if ((c[e[0]] < 0) != (c[e[1]] < 0)) { float t = c[e[0]] / (c[e[0]] - c[e[1]]); vec3 a(e[0] & 1, (e[0] >> 1) & 1, e[0] >> 2), b(e[1] & 1, (e[1] >> 1) & 1, e[1] >> 2); s += mix(a, b, t); cnt++; }
    Vtx v; v.p = lo + (vec3(x, y, z) + s / float(cnt)) * cell; ix[id(x, y, z)] = o.v.size(); o.v.push_back(v); }
#pragma omp parallel for
  for (size_t i = 0; i < o.v.size(); i++) { Vtx &v = o.v[i]; float e = cell * .5f; vec3 p = v.p;
    vec3 nn(f(p + vec3(e, 0, 0)) - f(p - vec3(e, 0, 0)), f(p + vec3(0, e, 0)) - f(p - vec3(0, e, 0)), f(p + vec3(0, 0, e)) - f(p - vec3(0, 0, e))); float L = length(nn); v.n = L > 1e-9 ? nn / L : vec3(0, 1, 0);
    v.p -= v.n * clamp(f(p), -cell * .5f, cell * .5f); float a = 0, w = 0; for (int k = 1; k <= 4; k++) { float h = aoR * k / 4, q = 1.f / k; a += q * clamp(f(v.p + v.n * h) / h, 0.f, 1.f); w += q; } v.ao = .25f + .75f * a / w;
    v.r = v.p; v.m = mat(v.p); bones(v.p, v.bi, v.bw); }
  auto q = [&](int a, int b, int c, int d, bool fl) { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (fl) std::swap(b, d); for (int k : {a, b, c, a, c, d}) o.i.push_back(k); };
  for (int z = 1; z < n.z - 1; z++) for (int y = 1; y < n.y - 1; y++) for (int x = 1; x < n.x - 1; x++) { bool s = g[id(x, y, z)] < 0;
    if (s != (g[id(x + 1, y, z)] < 0)) q(ix[id(x, y - 1, z - 1)], ix[id(x, y, z - 1)], ix[id(x, y, z)], ix[id(x, y - 1, z)], !s);
    if (s != (g[id(x, y + 1, z)] < 0)) q(ix[id(x - 1, y, z - 1)], ix[id(x - 1, y, z)], ix[id(x, y, z)], ix[id(x, y, z - 1)], !s);
    if (s != (g[id(x, y, z + 1)] < 0)) q(ix[id(x - 1, y - 1, z)], ix[id(x, y - 1, z)], ix[id(x, y, z)], ix[id(x - 1, y, z)], !s); }
  return o; }
inline void b0(vec3, vec4 &i, vec4 &w) { i = vec4(0); w = vec4(1, 0, 0, 0); }
template <class F, class M> MeshData prop(F f, M m, vec3 lo, vec3 hi, float cell, float aoR = .1f) { return mesher(f, m, b0, lo, hi, cell, aoR); }
inline void append(MeshData &a, const MeshData &b) { unsigned o = a.v.size(); a.v.insert(a.v.end(), b.v.begin(), b.v.end()); for (auto k : b.i) a.i.push_back(k + o); }
