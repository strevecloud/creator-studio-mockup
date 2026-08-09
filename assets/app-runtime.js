var rs = Object.create;
var Tn = Object.defineProperty;
var os = Object.getOwnPropertyDescriptor;
var is = Object.getOwnPropertyNames;
var as = Object.getPrototypeOf,
  ls = Object.prototype.hasOwnProperty;
var io = (e, t) => () => (e && (t = e((e = 0))), t);
var D = (e, t) => () => (t || e((t = { exports: {} }).exports, t), t.exports),
  ss = (e, t) => {
    for (var n in t) Tn(e, n, { get: t[n], enumerable: !0 });
  },
  cs = (e, t, n, r) => {
    if ((t && typeof t == "object") || typeof t == "function")
      for (let o of is(t))
        !ls.call(e, o) &&
          o !== n &&
          Tn(e, o, {
            get: () => t[o],
            enumerable: !(r = os(t, o)) || r.enumerable,
          });
    return e;
  };
var Nt = (e, t, n) => (
  (n = e != null ? rs(as(e)) : {}),
  cs(
    t || !e || !e.__esModule
      ? Tn(n, "default", { value: e, enumerable: !0 })
      : n,
    e,
  )
);
var so = D((Pt) => {
  "use strict";
  Object.defineProperty(Pt, "__esModule", { value: !0 });
  Pt.createChannel = void 0;
  var fs = 64,
    st = new Set();
  function lo(e, t) {
    if (e !== "fix" || typeof t != "string" || t.length === 0) return !1;
    if (st.has(t)) return !0;
    if ((st.add(t), st.size > fs)) {
      let n = st.values().next().value;
      n !== void 0 && st.delete(n);
    }
    return !1;
  }
  var $n = class {
      constructor(t) {
        ((this.targetOrigin = null),
          (this.started = !1),
          (this.handleMessage = async (n) => {
            if (n.source !== this.target) return;
            let { type: r, data: o, __requestId: i, __responseId: a } = n.data;
            if (a) {
              let s = this.pendingRequests.get(a);
              s && (s(o), this.pendingRequests.delete(a));
              return;
            }
            let l = this.handlers.get(r);
            if (!l) {
              (this.unhandledMessages.push(n),
                this.unhandledMessages.length > 100 &&
                  this.unhandledMessages.shift());
              return;
            }
            if (!lo(r, i))
              if (i)
                try {
                  let s = await Promise.resolve(l(o));
                  this.target.postMessage(
                    { __responseId: i, data: s ?? void 0 },
                    "*",
                  );
                } catch (s) {
                  console.error("[channel] Error handling message:", s);
                }
              else l(o);
          }),
          (this.target = t));
        try {
          this.targetOrigin = new URL(t.location.href).origin;
        } catch {
          this.targetOrigin = null;
        }
        ((this.handlers = new Map()),
          (this.pendingRequests = new Map()),
          (this.unhandledMessages = []));
      }
      isStale() {
        try {
          if (this.target.closed) return !0;
          let t = new URL(this.target.location.href).origin;
          return this.targetOrigin !== null && t !== this.targetOrigin;
        } catch {
          return this.targetOrigin !== null;
        }
      }
      send(t, n) {
        let r = { type: t };
        return (
          n && (r.data = n),
          new Promise((o) => {
            let i = Math.random().toString(36).substring(2);
            (this.pendingRequests.set(i, o),
              (r.__requestId = i),
              this.target.postMessage(r, "*"));
          })
        );
      }
      on(t, n) {
        this.handlers.set(t, n);
        let r = this.unhandledMessages.filter((o) => o.data.type === t);
        this.unhandledMessages = this.unhandledMessages.filter(
          (o) => o.data.type !== t,
        );
        for (let o of r) {
          let { data: i, __requestId: a } = o.data;
          lo(t, a) ||
            (a
              ? Promise.resolve(n(i))
                  .then((l) => {
                    this.target.postMessage(
                      { __responseId: a, data: l ?? void 0 },
                      "*",
                    );
                  })
                  .catch((l) => {
                    console.error(
                      "[channel] Error replaying buffered message:",
                      l,
                    );
                  })
              : n(i));
        }
      }
      start() {
        this.started ||
          (window.addEventListener("message", this.handleMessage),
          (this.started = !0));
      }
      destroy() {
        (window.removeEventListener("message", this.handleMessage),
          this.handlers.clear(),
          this.pendingRequests.clear(),
          (this.unhandledMessages = []),
          (this.started = !1));
      }
    },
    hs = (e) => new $n(e);
  Pt.createChannel = hs;
});
var Co = D((Fn) => {
  var Eo =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/".split(
      "",
    );
  Fn.encode = function (e) {
    if (0 <= e && e < Eo.length) return Eo[e];
    throw new TypeError("Must be between 0 and 63: " + e);
  };
  Fn.decode = function (e) {
    var t = 65,
      n = 90,
      r = 97,
      o = 122,
      i = 48,
      a = 57,
      l = 43,
      s = 47,
      c = 26,
      u = 52;
    return t <= e && e <= n
      ? e - t
      : r <= e && e <= o
        ? e - r + c
        : i <= e && e <= a
          ? e - i + u
          : e == l
            ? 62
            : e == s
              ? 63
              : -1;
  };
});
var Hn = D((Dn) => {
  var Ao = Co(),
    zn = 5,
    _o = 1 << zn,
    Mo = _o - 1,
    Lo = _o;
  function $s(e) {
    return e < 0 ? (-e << 1) + 1 : (e << 1) + 0;
  }
  function Rs(e) {
    var t = (e & 1) === 1,
      n = e >> 1;
    return t ? -n : n;
  }
  Dn.encode = function (t) {
    var n = "",
      r,
      o = $s(t);
    do ((r = o & Mo), (o >>>= zn), o > 0 && (r |= Lo), (n += Ao.encode(r)));
    while (o > 0);
    return n;
  };
  Dn.decode = function (t, n, r) {
    var o = t.length,
      i = 0,
      a = 0,
      l,
      s;
    do {
      if (n >= o) throw new Error("Expected more digits in base 64 VLQ value.");
      if (((s = Ao.decode(t.charCodeAt(n++))), s === -1))
        throw new Error("Invalid base64 digit: " + t.charAt(n - 1));
      ((l = !!(s & Lo)), (s &= Mo), (i = i + (s << a)), (a += zn));
    } while (l);
    ((r.value = Rs(i)), (r.rest = n));
  };
});
var Ve = D((j) => {
  function Os(e, t, n) {
    if (t in e) return e[t];
    if (arguments.length === 3) return n;
    throw new Error('"' + t + '" is a required argument.');
  }
  j.getArg = Os;
  var ko = /^(?:([\w+\-.]+):)?\/\/(?:(\w+:\w+)@)?([\w.-]*)(?::(\d+))?(.*)$/,
    Is = /^data:.+\,.+$/;
  function dt(e) {
    var t = e.match(ko);
    return t
      ? { scheme: t[1], auth: t[2], host: t[3], port: t[4], path: t[5] }
      : null;
  }
  j.urlParse = dt;
  function qe(e) {
    var t = "";
    return (
      e.scheme && (t += e.scheme + ":"),
      (t += "//"),
      e.auth && (t += e.auth + "@"),
      e.host && (t += e.host),
      e.port && (t += ":" + e.port),
      e.path && (t += e.path),
      t
    );
  }
  j.urlGenerate = qe;
  function Wn(e) {
    var t = e,
      n = dt(e);
    if (n) {
      if (!n.path) return e;
      t = n.path;
    }
    for (
      var r = j.isAbsolute(t), o = t.split(/\/+/), i, a = 0, l = o.length - 1;
      l >= 0;
      l--
    )
      ((i = o[l]),
        i === "."
          ? o.splice(l, 1)
          : i === ".."
            ? a++
            : a > 0 &&
              (i === ""
                ? (o.splice(l + 1, a), (a = 0))
                : (o.splice(l, 2), a--)));
    return (
      (t = o.join("/")),
      t === "" && (t = r ? "/" : "."),
      n ? ((n.path = t), qe(n)) : t
    );
  }
  j.normalize = Wn;
  function To(e, t) {
    (e === "" && (e = "."), t === "" && (t = "."));
    var n = dt(t),
      r = dt(e);
    if ((r && (e = r.path || "/"), n && !n.scheme))
      return (r && (n.scheme = r.scheme), qe(n));
    if (n || t.match(Is)) return t;
    if (r && !r.host && !r.path) return ((r.host = t), qe(r));
    var o = t.charAt(0) === "/" ? t : Wn(e.replace(/\/+$/, "") + "/" + t);
    return r ? ((r.path = o), qe(r)) : o;
  }
  j.join = To;
  j.isAbsolute = function (e) {
    return e.charAt(0) === "/" || ko.test(e);
  };
  function Ns(e, t) {
    (e === "" && (e = "."), (e = e.replace(/\/$/, "")));
    for (var n = 0; t.indexOf(e + "/") !== 0;) {
      var r = e.lastIndexOf("/");
      if (r < 0 || ((e = e.slice(0, r)), e.match(/^([^\/]+:\/)?\/*$/)))
        return t;
      ++n;
    }
    return Array(n + 1).join("../") + t.substr(e.length + 1);
  }
  j.relative = Ns;
  var $o = (function () {
    var e = Object.create(null);
    return !("__proto__" in e);
  })();
  function Ro(e) {
    return e;
  }
  function Ps(e) {
    return Oo(e) ? "$" + e : e;
  }
  j.toSetString = $o ? Ro : Ps;
  function Fs(e) {
    return Oo(e) ? e.slice(1) : e;
  }
  j.fromSetString = $o ? Ro : Fs;
  function Oo(e) {
    if (!e) return !1;
    var t = e.length;
    if (
      t < 9 ||
      e.charCodeAt(t - 1) !== 95 ||
      e.charCodeAt(t - 2) !== 95 ||
      e.charCodeAt(t - 3) !== 111 ||
      e.charCodeAt(t - 4) !== 116 ||
      e.charCodeAt(t - 5) !== 111 ||
      e.charCodeAt(t - 6) !== 114 ||
      e.charCodeAt(t - 7) !== 112 ||
      e.charCodeAt(t - 8) !== 95 ||
      e.charCodeAt(t - 9) !== 95
    )
      return !1;
    for (var n = t - 10; n >= 0; n--) if (e.charCodeAt(n) !== 36) return !1;
    return !0;
  }
  function zs(e, t, n) {
    var r = Ue(e.source, t.source);
    return r !== 0 ||
      ((r = e.originalLine - t.originalLine), r !== 0) ||
      ((r = e.originalColumn - t.originalColumn), r !== 0 || n) ||
      ((r = e.generatedColumn - t.generatedColumn), r !== 0) ||
      ((r = e.generatedLine - t.generatedLine), r !== 0)
      ? r
      : Ue(e.name, t.name);
  }
  j.compareByOriginalPositions = zs;
  function Ds(e, t, n) {
    var r = e.generatedLine - t.generatedLine;
    return r !== 0 ||
      ((r = e.generatedColumn - t.generatedColumn), r !== 0 || n) ||
      ((r = Ue(e.source, t.source)), r !== 0) ||
      ((r = e.originalLine - t.originalLine), r !== 0) ||
      ((r = e.originalColumn - t.originalColumn), r !== 0)
      ? r
      : Ue(e.name, t.name);
  }
  j.compareByGeneratedPositionsDeflated = Ds;
  function Ue(e, t) {
    return e === t ? 0 : e === null ? 1 : t === null ? -1 : e > t ? 1 : -1;
  }
  function Hs(e, t) {
    var n = e.generatedLine - t.generatedLine;
    return n !== 0 ||
      ((n = e.generatedColumn - t.generatedColumn), n !== 0) ||
      ((n = Ue(e.source, t.source)), n !== 0) ||
      ((n = e.originalLine - t.originalLine), n !== 0) ||
      ((n = e.originalColumn - t.originalColumn), n !== 0)
      ? n
      : Ue(e.name, t.name);
  }
  j.compareByGeneratedPositionsInflated = Hs;
  function Ws(e) {
    return JSON.parse(e.replace(/^\)]}'[^\n]*\n/, ""));
  }
  j.parseSourceMapInput = Ws;
  function Bs(e, t, n) {
    if (
      ((t = t || ""),
      e && (e[e.length - 1] !== "/" && t[0] !== "/" && (e += "/"), (t = e + t)),
      n)
    ) {
      var r = dt(n);
      if (!r) throw new Error("sourceMapURL could not be parsed");
      if (r.path) {
        var o = r.path.lastIndexOf("/");
        o >= 0 && (r.path = r.path.substring(0, o + 1));
      }
      t = To(qe(r), t);
    }
    return Wn(t);
  }
  j.computeSourceURL = Bs;
});
var Un = D((Io) => {
  var Bn = Ve(),
    qn = Object.prototype.hasOwnProperty,
    Re = typeof Map < "u";
  function pe() {
    ((this._array = []), (this._set = Re ? new Map() : Object.create(null)));
  }
  pe.fromArray = function (t, n) {
    for (var r = new pe(), o = 0, i = t.length; o < i; o++) r.add(t[o], n);
    return r;
  };
  pe.prototype.size = function () {
    return Re ? this._set.size : Object.getOwnPropertyNames(this._set).length;
  };
  pe.prototype.add = function (t, n) {
    var r = Re ? t : Bn.toSetString(t),
      o = Re ? this.has(t) : qn.call(this._set, r),
      i = this._array.length;
    ((!o || n) && this._array.push(t),
      o || (Re ? this._set.set(t, i) : (this._set[r] = i)));
  };
  pe.prototype.has = function (t) {
    if (Re) return this._set.has(t);
    var n = Bn.toSetString(t);
    return qn.call(this._set, n);
  };
  pe.prototype.indexOf = function (t) {
    if (Re) {
      var n = this._set.get(t);
      if (n >= 0) return n;
    } else {
      var r = Bn.toSetString(t);
      if (qn.call(this._set, r)) return this._set[r];
    }
    throw new Error('"' + t + '" is not in the set.');
  };
  pe.prototype.at = function (t) {
    if (t >= 0 && t < this._array.length) return this._array[t];
    throw new Error("No element indexed by " + t);
  };
  pe.prototype.toArray = function () {
    return this._array.slice();
  };
  Io.ArraySet = pe;
});
var Fo = D((Po) => {
  var No = Ve();
  function qs(e, t) {
    var n = e.generatedLine,
      r = t.generatedLine,
      o = e.generatedColumn,
      i = t.generatedColumn;
    return (
      r > n ||
      (r == n && i >= o) ||
      No.compareByGeneratedPositionsInflated(e, t) <= 0
    );
  }
  function Ht() {
    ((this._array = []),
      (this._sorted = !0),
      (this._last = { generatedLine: -1, generatedColumn: 0 }));
  }
  Ht.prototype.unsortedForEach = function (t, n) {
    this._array.forEach(t, n);
  };
  Ht.prototype.add = function (t) {
    qs(this._last, t)
      ? ((this._last = t), this._array.push(t))
      : ((this._sorted = !1), this._array.push(t));
  };
  Ht.prototype.toArray = function () {
    return (
      this._sorted ||
        (this._array.sort(No.compareByGeneratedPositionsInflated),
        (this._sorted = !0)),
      this._array
    );
  };
  Po.MappingList = Ht;
});
var Vn = D((zo) => {
  var ft = Hn(),
    B = Ve(),
    Wt = Un().ArraySet,
    Us = Fo().MappingList;
  function J(e) {
    (e || (e = {}),
      (this._file = B.getArg(e, "file", null)),
      (this._sourceRoot = B.getArg(e, "sourceRoot", null)),
      (this._skipValidation = B.getArg(e, "skipValidation", !1)),
      (this._sources = new Wt()),
      (this._names = new Wt()),
      (this._mappings = new Us()),
      (this._sourcesContents = null));
  }
  J.prototype._version = 3;
  J.fromSourceMap = function (t) {
    var n = t.sourceRoot,
      r = new J({ file: t.file, sourceRoot: n });
    return (
      t.eachMapping(function (o) {
        var i = {
          generated: { line: o.generatedLine, column: o.generatedColumn },
        };
        (o.source != null &&
          ((i.source = o.source),
          n != null && (i.source = B.relative(n, i.source)),
          (i.original = { line: o.originalLine, column: o.originalColumn }),
          o.name != null && (i.name = o.name)),
          r.addMapping(i));
      }),
      t.sources.forEach(function (o) {
        var i = o;
        (n !== null && (i = B.relative(n, o)),
          r._sources.has(i) || r._sources.add(i));
        var a = t.sourceContentFor(o);
        a != null && r.setSourceContent(o, a);
      }),
      r
    );
  };
  J.prototype.addMapping = function (t) {
    var n = B.getArg(t, "generated"),
      r = B.getArg(t, "original", null),
      o = B.getArg(t, "source", null),
      i = B.getArg(t, "name", null);
    (this._skipValidation || this._validateMapping(n, r, o, i),
      o != null &&
        ((o = String(o)), this._sources.has(o) || this._sources.add(o)),
      i != null && ((i = String(i)), this._names.has(i) || this._names.add(i)),
      this._mappings.add({
        generatedLine: n.line,
        generatedColumn: n.column,
        originalLine: r != null && r.line,
        originalColumn: r != null && r.column,
        source: o,
        name: i,
      }));
  };
  J.prototype.setSourceContent = function (t, n) {
    var r = t;
    (this._sourceRoot != null && (r = B.relative(this._sourceRoot, r)),
      n != null
        ? (this._sourcesContents ||
            (this._sourcesContents = Object.create(null)),
          (this._sourcesContents[B.toSetString(r)] = n))
        : this._sourcesContents &&
          (delete this._sourcesContents[B.toSetString(r)],
          Object.keys(this._sourcesContents).length === 0 &&
            (this._sourcesContents = null)));
  };
  J.prototype.applySourceMap = function (t, n, r) {
    var o = n;
    if (n == null) {
      if (t.file == null)
        throw new Error(
          `SourceMapGenerator.prototype.applySourceMap requires either an explicit source file, or the source map's "file" property. Both were omitted.`,
        );
      o = t.file;
    }
    var i = this._sourceRoot;
    i != null && (o = B.relative(i, o));
    var a = new Wt(),
      l = new Wt();
    (this._mappings.unsortedForEach(function (s) {
      if (s.source === o && s.originalLine != null) {
        var c = t.originalPositionFor({
          line: s.originalLine,
          column: s.originalColumn,
        });
        c.source != null &&
          ((s.source = c.source),
          r != null && (s.source = B.join(r, s.source)),
          i != null && (s.source = B.relative(i, s.source)),
          (s.originalLine = c.line),
          (s.originalColumn = c.column),
          c.name != null && (s.name = c.name));
      }
      var u = s.source;
      u != null && !a.has(u) && a.add(u);
      var d = s.name;
      d != null && !l.has(d) && l.add(d);
    }, this),
      (this._sources = a),
      (this._names = l),
      t.sources.forEach(function (s) {
        var c = t.sourceContentFor(s);
        c != null &&
          (r != null && (s = B.join(r, s)),
          i != null && (s = B.relative(i, s)),
          this.setSourceContent(s, c));
      }, this));
  };
  J.prototype._validateMapping = function (t, n, r, o) {
    if (n && typeof n.line != "number" && typeof n.column != "number")
      throw new Error(
        "original.line and original.column are not numbers -- you probably meant to omit the original mapping entirely and only map the generated position. If so, pass null for the original mapping instead of an object with empty or null values.",
      );
    if (!(
      t &&
      "line" in t &&
      "column" in t &&
      t.line > 0 &&
      t.column >= 0 &&
      !n &&
      !r &&
      !o
    )) {
      if (
        t &&
        "line" in t &&
        "column" in t &&
        n &&
        "line" in n &&
        "column" in n &&
        t.line > 0 &&
        t.column >= 0 &&
        n.line > 0 &&
        n.column >= 0 &&
        r
      )
        return;
      throw new Error(
        "Invalid mapping: " +
          JSON.stringify({ generated: t, source: r, original: n, name: o }),
      );
    }
  };
  J.prototype._serializeMappings = function () {
    for (
      var t = 0,
        n = 1,
        r = 0,
        o = 0,
        i = 0,
        a = 0,
        l = "",
        s,
        c,
        u,
        d,
        f = this._mappings.toArray(),
        h = 0,
        g = f.length;
      h < g;
      h++
    ) {
      if (((c = f[h]), (s = ""), c.generatedLine !== n))
        for (t = 0; c.generatedLine !== n;) ((s += ";"), n++);
      else if (h > 0) {
        if (!B.compareByGeneratedPositionsInflated(c, f[h - 1])) continue;
        s += ",";
      }
      ((s += ft.encode(c.generatedColumn - t)),
        (t = c.generatedColumn),
        c.source != null &&
          ((d = this._sources.indexOf(c.source)),
          (s += ft.encode(d - a)),
          (a = d),
          (s += ft.encode(c.originalLine - 1 - o)),
          (o = c.originalLine - 1),
          (s += ft.encode(c.originalColumn - r)),
          (r = c.originalColumn),
          c.name != null &&
            ((u = this._names.indexOf(c.name)),
            (s += ft.encode(u - i)),
            (i = u))),
        (l += s));
    }
    return l;
  };
  J.prototype._generateSourcesContent = function (t, n) {
    return t.map(function (r) {
      if (!this._sourcesContents) return null;
      n != null && (r = B.relative(n, r));
      var o = B.toSetString(r);
      return Object.prototype.hasOwnProperty.call(this._sourcesContents, o)
        ? this._sourcesContents[o]
        : null;
    }, this);
  };
  J.prototype.toJSON = function () {
    var t = {
      version: this._version,
      sources: this._sources.toArray(),
      names: this._names.toArray(),
      mappings: this._serializeMappings(),
    };
    return (
      this._file != null && (t.file = this._file),
      this._sourceRoot != null && (t.sourceRoot = this._sourceRoot),
      this._sourcesContents &&
        (t.sourcesContent = this._generateSourcesContent(
          t.sources,
          t.sourceRoot,
        )),
      t
    );
  };
  J.prototype.toString = function () {
    return JSON.stringify(this.toJSON());
  };
  zo.SourceMapGenerator = J;
});
var Do = D((Oe) => {
  Oe.GREATEST_LOWER_BOUND = 1;
  Oe.LEAST_UPPER_BOUND = 2;
  function Gn(e, t, n, r, o, i) {
    var a = Math.floor((t - e) / 2) + e,
      l = o(n, r[a], !0);
    return l === 0
      ? a
      : l > 0
        ? t - a > 1
          ? Gn(a, t, n, r, o, i)
          : i == Oe.LEAST_UPPER_BOUND
            ? t < r.length
              ? t
              : -1
            : a
        : a - e > 1
          ? Gn(e, a, n, r, o, i)
          : i == Oe.LEAST_UPPER_BOUND
            ? a
            : e < 0
              ? -1
              : e;
  }
  Oe.search = function (t, n, r, o) {
    if (n.length === 0) return -1;
    var i = Gn(-1, n.length, t, n, r, o || Oe.GREATEST_LOWER_BOUND);
    if (i < 0) return -1;
    for (; i - 1 >= 0 && r(n[i], n[i - 1], !0) === 0;) --i;
    return i;
  };
});
var Wo = D((Ho) => {
  function jn(e, t, n) {
    var r = e[t];
    ((e[t] = e[n]), (e[n] = r));
  }
  function Vs(e, t) {
    return Math.round(e + Math.random() * (t - e));
  }
  function Xn(e, t, n, r) {
    if (n < r) {
      var o = Vs(n, r),
        i = n - 1;
      jn(e, o, r);
      for (var a = e[r], l = n; l < r; l++)
        t(e[l], a) <= 0 && ((i += 1), jn(e, i, l));
      jn(e, i + 1, l);
      var s = i + 1;
      (Xn(e, t, n, s - 1), Xn(e, t, s + 1, r));
    }
  }
  Ho.quickSort = function (e, t) {
    Xn(e, t, 0, e.length - 1);
  };
});
var qo = D((Bt) => {
  var _ = Ve(),
    Yn = Do(),
    Ge = Un().ArraySet,
    Gs = Hn(),
    ht = Wo().quickSort;
  function N(e, t) {
    var n = e;
    return (
      typeof e == "string" && (n = _.parseSourceMapInput(e)),
      n.sections != null ? new ne(n, t) : new G(n, t)
    );
  }
  N.fromSourceMap = function (e, t) {
    return G.fromSourceMap(e, t);
  };
  N.prototype._version = 3;
  N.prototype.__generatedMappings = null;
  Object.defineProperty(N.prototype, "_generatedMappings", {
    configurable: !0,
    enumerable: !0,
    get: function () {
      return (
        this.__generatedMappings ||
          this._parseMappings(this._mappings, this.sourceRoot),
        this.__generatedMappings
      );
    },
  });
  N.prototype.__originalMappings = null;
  Object.defineProperty(N.prototype, "_originalMappings", {
    configurable: !0,
    enumerable: !0,
    get: function () {
      return (
        this.__originalMappings ||
          this._parseMappings(this._mappings, this.sourceRoot),
        this.__originalMappings
      );
    },
  });
  N.prototype._charIsMappingSeparator = function (t, n) {
    var r = t.charAt(n);
    return r === ";" || r === ",";
  };
  N.prototype._parseMappings = function (t, n) {
    throw new Error("Subclasses must implement _parseMappings");
  };
  N.GENERATED_ORDER = 1;
  N.ORIGINAL_ORDER = 2;
  N.GREATEST_LOWER_BOUND = 1;
  N.LEAST_UPPER_BOUND = 2;
  N.prototype.eachMapping = function (t, n, r) {
    var o = n || null,
      i = r || N.GENERATED_ORDER,
      a;
    switch (i) {
      case N.GENERATED_ORDER:
        a = this._generatedMappings;
        break;
      case N.ORIGINAL_ORDER:
        a = this._originalMappings;
        break;
      default:
        throw new Error("Unknown order of iteration.");
    }
    var l = this.sourceRoot;
    a.map(function (s) {
      var c = s.source === null ? null : this._sources.at(s.source);
      return (
        (c = _.computeSourceURL(l, c, this._sourceMapURL)),
        {
          source: c,
          generatedLine: s.generatedLine,
          generatedColumn: s.generatedColumn,
          originalLine: s.originalLine,
          originalColumn: s.originalColumn,
          name: s.name === null ? null : this._names.at(s.name),
        }
      );
    }, this).forEach(t, o);
  };
  N.prototype.allGeneratedPositionsFor = function (t) {
    var n = _.getArg(t, "line"),
      r = {
        source: _.getArg(t, "source"),
        originalLine: n,
        originalColumn: _.getArg(t, "column", 0),
      };
    if (((r.source = this._findSourceIndex(r.source)), r.source < 0)) return [];
    var o = [],
      i = this._findMapping(
        r,
        this._originalMappings,
        "originalLine",
        "originalColumn",
        _.compareByOriginalPositions,
        Yn.LEAST_UPPER_BOUND,
      );
    if (i >= 0) {
      var a = this._originalMappings[i];
      if (t.column === void 0)
        for (var l = a.originalLine; a && a.originalLine === l;)
          (o.push({
            line: _.getArg(a, "generatedLine", null),
            column: _.getArg(a, "generatedColumn", null),
            lastColumn: _.getArg(a, "lastGeneratedColumn", null),
          }),
            (a = this._originalMappings[++i]));
      else
        for (
          var s = a.originalColumn;
          a && a.originalLine === n && a.originalColumn == s;
        )
          (o.push({
            line: _.getArg(a, "generatedLine", null),
            column: _.getArg(a, "generatedColumn", null),
            lastColumn: _.getArg(a, "lastGeneratedColumn", null),
          }),
            (a = this._originalMappings[++i]));
    }
    return o;
  };
  Bt.SourceMapConsumer = N;
  function G(e, t) {
    var n = e;
    typeof e == "string" && (n = _.parseSourceMapInput(e));
    var r = _.getArg(n, "version"),
      o = _.getArg(n, "sources"),
      i = _.getArg(n, "names", []),
      a = _.getArg(n, "sourceRoot", null),
      l = _.getArg(n, "sourcesContent", null),
      s = _.getArg(n, "mappings"),
      c = _.getArg(n, "file", null);
    if (r != this._version) throw new Error("Unsupported version: " + r);
    (a && (a = _.normalize(a)),
      (o = o
        .map(String)
        .map(_.normalize)
        .map(function (u) {
          return a && _.isAbsolute(a) && _.isAbsolute(u) ? _.relative(a, u) : u;
        })),
      (this._names = Ge.fromArray(i.map(String), !0)),
      (this._sources = Ge.fromArray(o, !0)),
      (this._absoluteSources = this._sources.toArray().map(function (u) {
        return _.computeSourceURL(a, u, t);
      })),
      (this.sourceRoot = a),
      (this.sourcesContent = l),
      (this._mappings = s),
      (this._sourceMapURL = t),
      (this.file = c));
  }
  G.prototype = Object.create(N.prototype);
  G.prototype.consumer = N;
  G.prototype._findSourceIndex = function (e) {
    var t = e;
    if (
      (this.sourceRoot != null && (t = _.relative(this.sourceRoot, t)),
      this._sources.has(t))
    )
      return this._sources.indexOf(t);
    var n;
    for (n = 0; n < this._absoluteSources.length; ++n)
      if (this._absoluteSources[n] == e) return n;
    return -1;
  };
  G.fromSourceMap = function (t, n) {
    var r = Object.create(G.prototype),
      o = (r._names = Ge.fromArray(t._names.toArray(), !0)),
      i = (r._sources = Ge.fromArray(t._sources.toArray(), !0));
    ((r.sourceRoot = t._sourceRoot),
      (r.sourcesContent = t._generateSourcesContent(
        r._sources.toArray(),
        r.sourceRoot,
      )),
      (r.file = t._file),
      (r._sourceMapURL = n),
      (r._absoluteSources = r._sources.toArray().map(function (h) {
        return _.computeSourceURL(r.sourceRoot, h, n);
      })));
    for (
      var a = t._mappings.toArray().slice(),
        l = (r.__generatedMappings = []),
        s = (r.__originalMappings = []),
        c = 0,
        u = a.length;
      c < u;
      c++
    ) {
      var d = a[c],
        f = new Bo();
      ((f.generatedLine = d.generatedLine),
        (f.generatedColumn = d.generatedColumn),
        d.source &&
          ((f.source = i.indexOf(d.source)),
          (f.originalLine = d.originalLine),
          (f.originalColumn = d.originalColumn),
          d.name && (f.name = o.indexOf(d.name)),
          s.push(f)),
        l.push(f));
    }
    return (ht(r.__originalMappings, _.compareByOriginalPositions), r);
  };
  G.prototype._version = 3;
  Object.defineProperty(G.prototype, "sources", {
    get: function () {
      return this._absoluteSources.slice();
    },
  });
  function Bo() {
    ((this.generatedLine = 0),
      (this.generatedColumn = 0),
      (this.source = null),
      (this.originalLine = null),
      (this.originalColumn = null),
      (this.name = null));
  }
  G.prototype._parseMappings = function (t, n) {
    for (
      var r = 1,
        o = 0,
        i = 0,
        a = 0,
        l = 0,
        s = 0,
        c = t.length,
        u = 0,
        d = {},
        f = {},
        h = [],
        g = [],
        p,
        m,
        y,
        b,
        v;
      u < c;
    )
      if (t.charAt(u) === ";") (r++, u++, (o = 0));
      else if (t.charAt(u) === ",") u++;
      else {
        for (
          p = new Bo(), p.generatedLine = r, b = u;
          b < c && !this._charIsMappingSeparator(t, b);
          b++
        );
        if (((m = t.slice(u, b)), (y = d[m]), y)) u += m.length;
        else {
          for (y = []; u < b;)
            (Gs.decode(t, u, f), (v = f.value), (u = f.rest), y.push(v));
          if (y.length === 2)
            throw new Error("Found a source, but no line and column");
          if (y.length === 3)
            throw new Error("Found a source and line, but no column");
          d[m] = y;
        }
        ((p.generatedColumn = o + y[0]),
          (o = p.generatedColumn),
          y.length > 1 &&
            ((p.source = l + y[1]),
            (l += y[1]),
            (p.originalLine = i + y[2]),
            (i = p.originalLine),
            (p.originalLine += 1),
            (p.originalColumn = a + y[3]),
            (a = p.originalColumn),
            y.length > 4 && ((p.name = s + y[4]), (s += y[4]))),
          g.push(p),
          typeof p.originalLine == "number" && h.push(p));
      }
    (ht(g, _.compareByGeneratedPositionsDeflated),
      (this.__generatedMappings = g),
      ht(h, _.compareByOriginalPositions),
      (this.__originalMappings = h));
  };
  G.prototype._findMapping = function (t, n, r, o, i, a) {
    if (t[r] <= 0)
      throw new TypeError(
        "Line must be greater than or equal to 1, got " + t[r],
      );
    if (t[o] < 0)
      throw new TypeError(
        "Column must be greater than or equal to 0, got " + t[o],
      );
    return Yn.search(t, n, i, a);
  };
  G.prototype.computeColumnSpans = function () {
    for (var t = 0; t < this._generatedMappings.length; ++t) {
      var n = this._generatedMappings[t];
      if (t + 1 < this._generatedMappings.length) {
        var r = this._generatedMappings[t + 1];
        if (n.generatedLine === r.generatedLine) {
          n.lastGeneratedColumn = r.generatedColumn - 1;
          continue;
        }
      }
      n.lastGeneratedColumn = 1 / 0;
    }
  };
  G.prototype.originalPositionFor = function (t) {
    var n = {
        generatedLine: _.getArg(t, "line"),
        generatedColumn: _.getArg(t, "column"),
      },
      r = this._findMapping(
        n,
        this._generatedMappings,
        "generatedLine",
        "generatedColumn",
        _.compareByGeneratedPositionsDeflated,
        _.getArg(t, "bias", N.GREATEST_LOWER_BOUND),
      );
    if (r >= 0) {
      var o = this._generatedMappings[r];
      if (o.generatedLine === n.generatedLine) {
        var i = _.getArg(o, "source", null);
        i !== null &&
          ((i = this._sources.at(i)),
          (i = _.computeSourceURL(this.sourceRoot, i, this._sourceMapURL)));
        var a = _.getArg(o, "name", null);
        return (
          a !== null && (a = this._names.at(a)),
          {
            source: i,
            line: _.getArg(o, "originalLine", null),
            column: _.getArg(o, "originalColumn", null),
            name: a,
          }
        );
      }
    }
    return { source: null, line: null, column: null, name: null };
  };
  G.prototype.hasContentsOfAllSources = function () {
    return this.sourcesContent
      ? this.sourcesContent.length >= this._sources.size() &&
          !this.sourcesContent.some(function (t) {
            return t == null;
          })
      : !1;
  };
  G.prototype.sourceContentFor = function (t, n) {
    if (!this.sourcesContent) return null;
    var r = this._findSourceIndex(t);
    if (r >= 0) return this.sourcesContent[r];
    var o = t;
    this.sourceRoot != null && (o = _.relative(this.sourceRoot, o));
    var i;
    if (this.sourceRoot != null && (i = _.urlParse(this.sourceRoot))) {
      var a = o.replace(/^file:\/\//, "");
      if (i.scheme == "file" && this._sources.has(a))
        return this.sourcesContent[this._sources.indexOf(a)];
      if ((!i.path || i.path == "/") && this._sources.has("/" + o))
        return this.sourcesContent[this._sources.indexOf("/" + o)];
    }
    if (n) return null;
    throw new Error('"' + o + '" is not in the SourceMap.');
  };
  G.prototype.generatedPositionFor = function (t) {
    var n = _.getArg(t, "source");
    if (((n = this._findSourceIndex(n)), n < 0))
      return { line: null, column: null, lastColumn: null };
    var r = {
        source: n,
        originalLine: _.getArg(t, "line"),
        originalColumn: _.getArg(t, "column"),
      },
      o = this._findMapping(
        r,
        this._originalMappings,
        "originalLine",
        "originalColumn",
        _.compareByOriginalPositions,
        _.getArg(t, "bias", N.GREATEST_LOWER_BOUND),
      );
    if (o >= 0) {
      var i = this._originalMappings[o];
      if (i.source === r.source)
        return {
          line: _.getArg(i, "generatedLine", null),
          column: _.getArg(i, "generatedColumn", null),
          lastColumn: _.getArg(i, "lastGeneratedColumn", null),
        };
    }
    return { line: null, column: null, lastColumn: null };
  };
  Bt.BasicSourceMapConsumer = G;
  function ne(e, t) {
    var n = e;
    typeof e == "string" && (n = _.parseSourceMapInput(e));
    var r = _.getArg(n, "version"),
      o = _.getArg(n, "sections");
    if (r != this._version) throw new Error("Unsupported version: " + r);
    ((this._sources = new Ge()), (this._names = new Ge()));
    var i = { line: -1, column: 0 };
    this._sections = o.map(function (a) {
      if (a.url)
        throw new Error("Support for url field in sections not implemented.");
      var l = _.getArg(a, "offset"),
        s = _.getArg(l, "line"),
        c = _.getArg(l, "column");
      if (s < i.line || (s === i.line && c < i.column))
        throw new Error("Section offsets must be ordered and non-overlapping.");
      return (
        (i = l),
        {
          generatedOffset: { generatedLine: s + 1, generatedColumn: c + 1 },
          consumer: new N(_.getArg(a, "map"), t),
        }
      );
    });
  }
  ne.prototype = Object.create(N.prototype);
  ne.prototype.constructor = N;
  ne.prototype._version = 3;
  Object.defineProperty(ne.prototype, "sources", {
    get: function () {
      for (var e = [], t = 0; t < this._sections.length; t++)
        for (var n = 0; n < this._sections[t].consumer.sources.length; n++)
          e.push(this._sections[t].consumer.sources[n]);
      return e;
    },
  });
  ne.prototype.originalPositionFor = function (t) {
    var n = {
        generatedLine: _.getArg(t, "line"),
        generatedColumn: _.getArg(t, "column"),
      },
      r = Yn.search(n, this._sections, function (i, a) {
        var l = i.generatedLine - a.generatedOffset.generatedLine;
        return l || i.generatedColumn - a.generatedOffset.generatedColumn;
      }),
      o = this._sections[r];
    return o
      ? o.consumer.originalPositionFor({
          line: n.generatedLine - (o.generatedOffset.generatedLine - 1),
          column:
            n.generatedColumn -
            (o.generatedOffset.generatedLine === n.generatedLine
              ? o.generatedOffset.generatedColumn - 1
              : 0),
          bias: t.bias,
        })
      : { source: null, line: null, column: null, name: null };
  };
  ne.prototype.hasContentsOfAllSources = function () {
    return this._sections.every(function (t) {
      return t.consumer.hasContentsOfAllSources();
    });
  };
  ne.prototype.sourceContentFor = function (t, n) {
    for (var r = 0; r < this._sections.length; r++) {
      var o = this._sections[r],
        i = o.consumer.sourceContentFor(t, !0);
      if (i) return i;
    }
    if (n) return null;
    throw new Error('"' + t + '" is not in the SourceMap.');
  };
  ne.prototype.generatedPositionFor = function (t) {
    for (var n = 0; n < this._sections.length; n++) {
      var r = this._sections[n];
      if (r.consumer._findSourceIndex(_.getArg(t, "source")) !== -1) {
        var o = r.consumer.generatedPositionFor(t);
        if (o) {
          var i = {
            line: o.line + (r.generatedOffset.generatedLine - 1),
            column:
              o.column +
              (r.generatedOffset.generatedLine === o.line
                ? r.generatedOffset.generatedColumn - 1
                : 0),
          };
          return i;
        }
      }
    }
    return { line: null, column: null };
  };
  ne.prototype._parseMappings = function (t, n) {
    ((this.__generatedMappings = []), (this.__originalMappings = []));
    for (var r = 0; r < this._sections.length; r++)
      for (
        var o = this._sections[r], i = o.consumer._generatedMappings, a = 0;
        a < i.length;
        a++
      ) {
        var l = i[a],
          s = o.consumer._sources.at(l.source);
        ((s = _.computeSourceURL(o.consumer.sourceRoot, s, this._sourceMapURL)),
          this._sources.add(s),
          (s = this._sources.indexOf(s)));
        var c = null;
        l.name &&
          ((c = o.consumer._names.at(l.name)),
          this._names.add(c),
          (c = this._names.indexOf(c)));
        var u = {
          source: s,
          generatedLine:
            l.generatedLine + (o.generatedOffset.generatedLine - 1),
          generatedColumn:
            l.generatedColumn +
            (o.generatedOffset.generatedLine === l.generatedLine
              ? o.generatedOffset.generatedColumn - 1
              : 0),
          originalLine: l.originalLine,
          originalColumn: l.originalColumn,
          name: c,
        };
        (this.__generatedMappings.push(u),
          typeof u.originalLine == "number" && this.__originalMappings.push(u));
      }
    (ht(this.__generatedMappings, _.compareByGeneratedPositionsDeflated),
      ht(this.__originalMappings, _.compareByOriginalPositions));
  };
  Bt.IndexedSourceMapConsumer = ne;
});
var Vo = D((Uo) => {
  var js = Vn().SourceMapGenerator,
    qt = Ve(),
    Xs = /(\r?\n)/,
    Ys = 10,
    je = "$$$isSourceNode$$$";
  function K(e, t, n, r, o) {
    ((this.children = []),
      (this.sourceContents = {}),
      (this.line = e ?? null),
      (this.column = t ?? null),
      (this.source = n ?? null),
      (this.name = o ?? null),
      (this[je] = !0),
      r != null && this.add(r));
  }
  K.fromStringWithSourceMap = function (t, n, r) {
    var o = new K(),
      i = t.split(Xs),
      a = 0,
      l = function () {
        var f = g(),
          h = g() || "";
        return f + h;
        function g() {
          return a < i.length ? i[a++] : void 0;
        }
      },
      s = 1,
      c = 0,
      u = null;
    return (
      n.eachMapping(function (f) {
        if (u !== null)
          if (s < f.generatedLine) (d(u, l()), s++, (c = 0));
          else {
            var h = i[a] || "",
              g = h.substr(0, f.generatedColumn - c);
            ((i[a] = h.substr(f.generatedColumn - c)),
              (c = f.generatedColumn),
              d(u, g),
              (u = f));
            return;
          }
        for (; s < f.generatedLine;) (o.add(l()), s++);
        if (c < f.generatedColumn) {
          var h = i[a] || "";
          (o.add(h.substr(0, f.generatedColumn)),
            (i[a] = h.substr(f.generatedColumn)),
            (c = f.generatedColumn));
        }
        u = f;
      }, this),
      a < i.length && (u && d(u, l()), o.add(i.splice(a).join(""))),
      n.sources.forEach(function (f) {
        var h = n.sourceContentFor(f);
        h != null &&
          (r != null && (f = qt.join(r, f)), o.setSourceContent(f, h));
      }),
      o
    );
    function d(f, h) {
      if (f === null || f.source === void 0) o.add(h);
      else {
        var g = r ? qt.join(r, f.source) : f.source;
        o.add(new K(f.originalLine, f.originalColumn, g, h, f.name));
      }
    }
  };
  K.prototype.add = function (t) {
    if (Array.isArray(t))
      t.forEach(function (n) {
        this.add(n);
      }, this);
    else if (t[je] || typeof t == "string") t && this.children.push(t);
    else
      throw new TypeError(
        "Expected a SourceNode, string, or an array of SourceNodes and strings. Got " +
          t,
      );
    return this;
  };
  K.prototype.prepend = function (t) {
    if (Array.isArray(t))
      for (var n = t.length - 1; n >= 0; n--) this.prepend(t[n]);
    else if (t[je] || typeof t == "string") this.children.unshift(t);
    else
      throw new TypeError(
        "Expected a SourceNode, string, or an array of SourceNodes and strings. Got " +
          t,
      );
    return this;
  };
  K.prototype.walk = function (t) {
    for (var n, r = 0, o = this.children.length; r < o; r++)
      ((n = this.children[r]),
        n[je]
          ? n.walk(t)
          : n !== "" &&
            t(n, {
              source: this.source,
              line: this.line,
              column: this.column,
              name: this.name,
            }));
  };
  K.prototype.join = function (t) {
    var n,
      r,
      o = this.children.length;
    if (o > 0) {
      for (n = [], r = 0; r < o - 1; r++) (n.push(this.children[r]), n.push(t));
      (n.push(this.children[r]), (this.children = n));
    }
    return this;
  };
  K.prototype.replaceRight = function (t, n) {
    var r = this.children[this.children.length - 1];
    return (
      r[je]
        ? r.replaceRight(t, n)
        : typeof r == "string"
          ? (this.children[this.children.length - 1] = r.replace(t, n))
          : this.children.push("".replace(t, n)),
      this
    );
  };
  K.prototype.setSourceContent = function (t, n) {
    this.sourceContents[qt.toSetString(t)] = n;
  };
  K.prototype.walkSourceContents = function (t) {
    for (var n = 0, r = this.children.length; n < r; n++)
      this.children[n][je] && this.children[n].walkSourceContents(t);
    for (
      var o = Object.keys(this.sourceContents), n = 0, r = o.length;
      n < r;
      n++
    )
      t(qt.fromSetString(o[n]), this.sourceContents[o[n]]);
  };
  K.prototype.toString = function () {
    var t = "";
    return (
      this.walk(function (n) {
        t += n;
      }),
      t
    );
  };
  K.prototype.toStringWithSourceMap = function (t) {
    var n = { code: "", line: 1, column: 0 },
      r = new js(t),
      o = !1,
      i = null,
      a = null,
      l = null,
      s = null;
    return (
      this.walk(function (c, u) {
        ((n.code += c),
          u.source !== null && u.line !== null && u.column !== null
            ? ((i !== u.source ||
                a !== u.line ||
                l !== u.column ||
                s !== u.name) &&
                r.addMapping({
                  source: u.source,
                  original: { line: u.line, column: u.column },
                  generated: { line: n.line, column: n.column },
                  name: u.name,
                }),
              (i = u.source),
              (a = u.line),
              (l = u.column),
              (s = u.name),
              (o = !0))
            : o &&
              (r.addMapping({ generated: { line: n.line, column: n.column } }),
              (i = null),
              (o = !1)));
        for (var d = 0, f = c.length; d < f; d++)
          c.charCodeAt(d) === Ys
            ? (n.line++,
              (n.column = 0),
              d + 1 === f
                ? ((i = null), (o = !1))
                : o &&
                  r.addMapping({
                    source: u.source,
                    original: { line: u.line, column: u.column },
                    generated: { line: n.line, column: n.column },
                    name: u.name,
                  }))
            : n.column++;
      }),
      this.walkSourceContents(function (c, u) {
        r.setSourceContent(c, u);
      }),
      { code: n.code, map: r }
    );
  };
  Uo.SourceNode = K;
});
var Go = D((Ut) => {
  Ut.SourceMapGenerator = Vn().SourceMapGenerator;
  Ut.SourceMapConsumer = qo().SourceMapConsumer;
  Ut.SourceNode = Vo().SourceNode;
});
var Xo = D((_h, jo) => {
  "use strict";
  jo.exports = class ae {
    constructor(t) {
      try {
        t(
          (n) => {
            this.setValue(n, !1);
          },
          (n) => {
            this.setValue(n, !0);
          },
        );
      } catch (n) {
        this.setValue(n, !0);
      }
    }
    setValue(t, n) {
      ((this.val = t instanceof ae ? t.val : t),
        (this.rejected = n || (t instanceof ae ? t.rejected : !1)));
    }
    static valueFrom(t) {
      if (t instanceof ae) {
        if (t.rejected) throw t.val;
        return t.val;
      } else return t;
    }
    then(t) {
      try {
        if (!this.rejected) return ae.resolve(t(this.val));
      } catch (n) {
        return ae.reject(n);
      }
      return this;
    }
    catch(t) {
      try {
        if (this.rejected) return ae.resolve(t(this.val));
      } catch (n) {
        return ae.reject(n);
      }
      return this;
    }
    static resolve(t) {
      return new ae((n) => {
        n(t);
      });
    }
    static reject(t) {
      return new ae((n, r) => {
        r(t);
      });
    }
  };
});
var Ko = D((Mh, Zo) => {
  "use strict";
  var Yo = typeof window < "u" && window.window === window && window.navigator,
    Zs = Yo ? window.location.href : process.cwd(),
    Ks = new RegExp(
      "^((https|http)://)?[a-z0-9A-Z]{3}.[a-z0-9A-Z][a-z0-9A-Z]{0,61}?[a-z0-9A-Z].com|net|cn|cc (:s[0-9]{1-4})?/$",
    ),
    ge = (Zo.exports = {
      concat(e, t) {
        let n = e[e.length - 1] === "/",
          r = t[0] === "/";
        return e + (n || r ? "" : "/") + (n && r ? t.substring(1) : t);
      },
      resolve(e) {
        return ge.isAbsolute(e)
          ? ge.normalize(e)
          : ge.normalize(ge.concat(Zs, e));
      },
      normalize(e) {
        let t = [],
          n = 0;
        e.split("/")
          .reverse()
          .filter((o) => o !== ".")
          .forEach((o) => {
            o === ".." ? n++ : n === 0 ? t.push(o) : n--;
          });
        let r = t.reverse().join("/");
        return (
          (Yo && r[0] === "/"
            ? r[1] === "/"
              ? window.location.protocol
              : window.location.origin
            : "") + r
        );
      },
      isData: (e) => e.indexOf("data:") === 0,
      isURL: (e) => Ks.test(e),
      isAbsolute: (e) => e[0] === "/" || /^[^\/]*:/.test(e),
      relativeToFile(e, t) {
        return ge.isData(e) || ge.isAbsolute(t)
          ? ge.normalize(t)
          : ge.normalize(ge.concat(e.split("/").slice(0, -1).join("/"), t));
      },
    });
});
var Jo = D((Lh, Qo) => {
  "use strict";
  Qo.exports = Qs;
  function Qs(e) {
    if (!/^data\:/i.test(e))
      throw new TypeError(
        '`uri` does not appear to be a Data URI (must begin with "data:")',
      );
    e = e.replace(/\r?\n/g, "");
    var t = e.indexOf(",");
    if (t === -1 || t <= 4) throw new TypeError("malformed data: URI");
    for (
      var n = e.substring(5, t).split(";"),
        r = n[0] || "text/plain",
        o = r,
        i = !1,
        a = "",
        l = 1;
      l < n.length;
      l++
    )
      n[l] == "base64"
        ? (i = !0)
        : ((o += ";" + n[l]),
          n[l].indexOf("charset=") == 0 && (a = n[l].substring(8)));
    !n[0] && !a.length && ((o += ";charset=US-ASCII"), (a = "US-ASCII"));
    var s = unescape(e.substring(t + 1)),
      c = i ? "base64" : "ascii",
      u = Buffer.from ? Buffer.from(s, c) : new Buffer(s, c);
    return ((u.type = r), (u.typeFull = o), (u.charset = a), u);
  }
});
var ri = D((kh, Gt) => {
  "use strict";
  var { assign: Xe } = Object,
    Kn = typeof window < "u" && window.window === window && window.navigator,
    Js = Go().SourceMapConsumer,
    Vt = Xo(),
    Zn = Ko(),
    ec = Jo(),
    ti = Kn ? null : Gt.require,
    ei = (e) => {
      let t = (n) => (n in t.cache ? t.cache[n] : (t.cache[n] = e(n)));
      return (
        (t.forgetEverything = () => {
          t.cache = Object.create(null);
        }),
        (t.cache = Object.create(null)),
        t
      );
    };
  function ni(e, t) {
    let n = t ? Vt : Promise,
      r = ei((l) => o(l, e(l)));
    function o(l, s) {
      return s === void 0
        ? r(Zn.resolve(l))
        : n.resolve(s).then((c) => {
            let u,
              d,
              f,
              h = (g) => (f = f || i(u))(g);
            return (u = {
              path: l,
              text: c,
              get lines() {
                return (d =
                  d ||
                  c.split(`
`));
              },
              resolve(g) {
                let p = h(g);
                if (t)
                  try {
                    return Vt.valueFrom(p);
                  } catch (m) {
                    return Xe({}, g, { error: m });
                  }
                else return Promise.resolve(p);
              },
              _resolve: h,
            });
          });
    }
    function i(l) {
      let s = /\u0023 sourceMappingURL=(.+)\n?/g,
        c;
      for (;;) {
        let f = s.exec(l.text);
        if (f) c = f;
        else break;
      }
      let u = c && c[1],
        d = (f) =>
          Xe({}, f, { sourceFile: l, sourceLine: l.lines[f.line - 1] || "" });
      return u ? a(l.path, u, d) : d;
    }
    function a(l, s, c) {
      let u = s.startsWith("data:")
          ? o(l, ec(s).toString())
          : o(Zn.relativeToFile(l, s)),
        d = u.then((h) => Js(JSON.parse(h.text))),
        f = ei(function (g) {
          return u.then((p) => {
            let m = Zn.relativeToFile(p.path, g);
            return d.then((y) => o(m, y.sourceContentFor(g, !0) || void 0));
          });
        });
      return (h) =>
        d
          .then((g) => {
            let p = g.originalPositionFor(h);
            return p.source
              ? f(p.source).then((m) =>
                  m._resolve(
                    Xe({}, h, {
                      line: p.line,
                      column: p.column + 1,
                      name: p.name,
                    }),
                  ),
                )
              : c(h);
          })
          .catch((g) => Xe(c(h), { sourceMapError: g }));
    }
    return Xe(
      function (s) {
        let c = o(s);
        if (t)
          try {
            return Vt.valueFrom(c);
          } catch (u) {
            let d = {
              path: s,
              text: "",
              lines: [],
              error: u,
              resolve(f) {
                return Xe({}, f, { error: u, sourceLine: "", sourceFile: d });
              },
            };
            return d;
          }
        return c;
      },
      { resetCache: () => r.forgetEverything(), getCache: () => r.cache },
    );
  }
  Gt.exports = ni(function (t) {
    return new Vt((n) => {
      if (Kn) {
        let r = new XMLHttpRequest();
        (r.open("GET", t, !1), r.send(null), n(r.responseText));
      } else n(ti("fs").readFileSync(t, { encoding: "utf8" }));
    });
  }, !0);
  Gt.exports.async = ni(function (t) {
    return new Promise((n, r) => {
      if (Kn) {
        let o = new XMLHttpRequest();
        (o.open("GET", t),
          (o.onreadystatechange = (i) => {
            o.readyState === 4 &&
              (o.status === 200
                ? n(o.responseText)
                : r(new Error(o.statusText)));
          }),
          o.send(null));
      } else
        ti("fs").readFile(t, { encoding: "utf8" }, (o, i) => {
          o ? r(o) : n(i);
        });
    });
  });
});
var ii = D((Th, oi) => {
  "use strict";
  oi.exports = (e, t) => {
    let n = e || [],
      r = [],
      o = { label: void 0, items: [n.first] };
    return (
      n.forEach((i) => {
        let a = t(i);
        o.label !== a && o.items.length
          ? r.push((o = { label: a, items: [i] }))
          : o.items.push(i);
      }),
      r
    );
  };
});
var li = D(($h, tr) => {
  "use strict";
  var tc = (function () {
      function e(t, n) {
        var r = [],
          o = !0,
          i = !1,
          a = void 0;
        try {
          for (
            var l = t[Symbol.iterator](), s;
            !(o = (s = l.next()).done) &&
            (r.push(s.value), !(n && r.length === n));
            o = !0
          );
        } catch (c) {
          ((i = !0), (a = c));
        } finally {
          try {
            !o && l.return && l.return();
          } finally {
            if (i) throw a;
          }
        }
        return r;
      }
      return function (t, n) {
        if (Array.isArray(t)) return t;
        if (Symbol.iterator in Object(t)) return e(t, n);
        throw new TypeError(
          "Invalid attempt to destructure non-iterable instance",
        );
      };
    })(),
    jt =
      "[\x1B\x9B][[()#;?]*(?:[0-9]{1,4}(?:;[0-9]{0,4})*)?[0-9A-PRZcf-nqry=><]",
    ai = "\0-\b\v-\x1B\x9B\xAD\u200B\u2028\u2029\uFEFF\uFE00-\uFE0F",
    er =
      `
` + ai,
    nc = new RegExp("(?:" + jt + ")|[" + ai + "]", "g"),
    Qn = new RegExp("(?:" + jt + ")|[" + er + "]", "g"),
    Jn = new RegExp("((?:" + jt + ")|[	" + er + "])?([^	" + er + "]*)", "g");
  tr.exports = {
    zeroWidthCharacters: Qn,
    ansiEscapeCodes: new RegExp(jt, "g"),
    strlen: (e) => Array.from(e.replace(Qn, "")).length,
    isBlank: (e) => e.replace(Qn, "").replace(/\s/g, "").length === 0,
    blank: (e) =>
      Array.from(e.replace(nc, ""))
        .map((t) =>
          t === "	" ||
          t ===
            `
`
            ? t
            : " ",
        )
        .join(""),
    partition(e) {
      for (var t, n = []; Jn.lastIndex !== e.length && (t = Jn.exec(e));)
        n.push([t[1] || "", t[2]]);
      return ((Jn.lastIndex = 0), n);
    },
    first(e, t) {
      let n = "",
        r = 0;
      for (let i of tr.exports.partition(e)) {
        var o = tc(i, 2);
        let a = o[0],
          l = o[1],
          s = Array.from(l).slice(0, t - r);
        ((n += a + s.join("")), (r += s.length));
      }
      return n;
    },
  };
});
var fi = D((Rh, di) => {
  "use strict";
  function Ye(e) {
    if (Array.isArray(e)) {
      for (var t = 0, n = Array(e.length); t < e.length; t++) n[t] = e[t];
      return n;
    } else return Array.from(e);
  }
  var Xt = Object,
    ci = li(),
    rc = ci.first,
    Yt = ci.strlen,
    oc = (e, t) => rc(e, t - 1) + "\u2026",
    si = (e, t) => {
      let n = (g, p) =>
          g
            .reduce(
              (m, y) => y.map((b, v) => [].concat(Ye(m[v] || []), [b])),
              [],
            )
            .map((m) => p.apply(void 0, Ye(m))),
        r = e.map((g) => g.map((p) => p.replace(/\n/g, "\\n"))),
        o = r.map((g) => g.map(Yt)),
        i = n(o, Math.max),
        a = Xt.assign(
          {
            delimiter: "  ",
            minColumnWidths: i.map((g) => 0),
            maxTotalWidth: 0,
          },
          t,
        ),
        l = Yt(a.delimiter),
        s = i.reduce((g, p) => g + p, 0),
        c = i.map((g) => g / s),
        u = a.maxTotalWidth - l * (i.length - 1),
        d = Math.max(0, s - u),
        f = n([a.minColumnWidths, i, c], (g, p, m) =>
          Math.max(g, Math.floor(p - d * m)),
        ),
        h = o.map((g) => n([f, g], (p, m) => p - m));
      return n([r, h], (g, p) =>
        n([g, p], (m, y) =>
          y >= 0
            ? a.right
              ? " ".repeat(y) + m
              : m + " ".repeat(y)
            : oc(m, Yt(m) + y),
        ).join(a.delimiter),
      );
    },
    ui = (e) =>
      Xt.assign(
        (t) => {
          var n;
          if (t[0] && Array.isArray(t[0]))
            return si(
              t.map((a) =>
                a.map((l, s) => (l === void 0 ? "" : e.print(l, s))),
              ),
              e,
            ).join(`
`);
          let r = [].concat(
              Ye(new Set((n = []).concat.apply(n, Ye(t.map(Xt.keys))))),
            ),
            o = [r.map(e.title)].concat(
              Ye(
                t.map((a) =>
                  r.map((l) => (a[l] === void 0 ? "" : e.print(a[l], l))),
                ),
              ),
            ),
            i = si(o, e);
          return (
            e.dash ? [i[0], e.dash.repeat(Yt(i[0]))].concat(Ye(i.slice(1))) : i
          ).join(`
`);
        },
        e,
        { configure: (t) => ui(Xt.assign({}, e, t)) },
      );
  di.exports = ui({
    maxTotalWidth: Number.MAX_SAFE_INTEGER,
    print: String,
    title: String,
    dash: "-",
    right: !1,
  });
});
var rr = D((Oh, nr) => {
  "use strict";
  var Zt = Object,
    Ze = typeof window < "u" && window.window === window && window.navigator,
    hi = Ze ? null : nr.require,
    mi = (e) => e[e.length - 1],
    Kt = ri(),
    ic = ii(),
    ac = fi(),
    mt = (e) => e.replace(/\\/g, "/"),
    pi = Ze ? window.location.href : mt(process.cwd()) + "/",
    pt = class e {
      constructor(t, n) {
        let r = t,
          o = t && t instanceof SyntaxError && !Ze;
        if (
          (t || ((t = new Error()), (n = n === void 0 ? 1 : n)),
          t instanceof Error && (t = t.stack || ""),
          typeof t == "string" &&
            (t = this.rawParse(t)
              .slice(n)
              .map((i) => this.extractEntryMetadata(i))),
          Array.isArray(t))
        ) {
          if (o) {
            let i = hi("util").inspect(r).split(`
`),
              a = i[0].split(":"),
              l = a.pop(),
              s = a.join(":");
            s &&
              t.unshift({
                file: mt(s),
                line: l,
                column: (i[2] || "").indexOf("^") + 1,
                sourceLine: i[1],
                callee: "(syntax error)",
                syntaxError: !0,
              });
          }
          this.items = t;
        } else this.items = [];
      }
      extractEntryMetadata(t) {
        let n = this.decomposePath(t.file || ""),
          r = n[0],
          o = n[1];
        return Zt.assign(t, {
          calleeShort: t.calleeShort || mi((t.callee || "").split(".")),
          fileRelative: r,
          fileShort: this.shortenPath(r),
          fileName: mi((t.file || "").split("/")),
          thirdParty: this.isThirdParty(r, o) && !t.index,
          externalDomain: o,
        });
      }
      shortenPath(t) {
        return t
          .replace(/^node_modules\//, "")
          .replace(/^webpack\/bootstrap\//, "")
          .replace(/^__parcel_source_root\//, "");
      }
      decomposePath(t) {
        let n = t;
        Ze && (n = n.replace(pi, ""));
        let r = n.match(/^(http|https)\:\/\/?([^\/]+)\/(.*)/),
          o = r ? r[2] : void 0;
        return (
          (n = r ? r[3] : n),
          Ze || (n = hi("path").relative(pi, n)),
          [mt(n).replace(/^.*\:\/\/?\/?/, ""), o]
        );
      }
      isThirdParty(t, n) {
        return (
          n ||
          t[0] === "~" ||
          t[0] === "/" ||
          t.indexOf("node_modules") === 0 ||
          t.indexOf("webpack/bootstrap") === 0
        );
      }
      rawParse(t) {
        return (t || "")
          .split(
            `
`,
          )
          .map((o) => {
            o = o.trim();
            let i,
              a = [],
              l,
              s,
              c;
            if (
              (s = o.match(/at (.+) \(eval at .+ \((.+)\), .+\)/)) ||
              (s = o.match(/at (.+) \((.+)\)/)) ||
              (o.slice(0, 3) !== "at " && (s = o.match(/(.*)@(.*)/)))
            )
              ((i = s[1]),
                (l = s[2] === "native"),
                (a = (
                  s[2].match(/(.*):(\d+):(\d+)/) ||
                  s[2].match(/(.*):(\d+)/) ||
                  []
                ).slice(1)));
            else if ((c = o.match(/^(at\s+)*(.+):(\d+):(\d+)/))) a = c.slice(2);
            else return;
            return (
              i && !a[0] && i.split(".")[0] === "Array" && (l = !0),
              {
                beforeParse: o,
                callee: i || "",
                index: Ze && a[0] === window.location.href,
                native: l || !1,
                file: mt(a[0] || ""),
                line: parseInt(a[1] || "", 10) || void 0,
                column: parseInt(a[2] || "", 10) || void 0,
              }
            );
          })
          .filter((o) => o !== void 0);
      }
      withSourceAt(t) {
        return this.items[t] && this.withSource(this.items[t]);
      }
      withSourceAsyncAt(t) {
        return this.items[t] && this.withSourceAsync(this.items[t]);
      }
      withSource(t) {
        if (this.shouldSkipResolving(t)) return t;
        {
          let n = Kt(t.file || "").resolve(t);
          return n.sourceFile ? this.withSourceResolved(t, n) : t;
        }
      }
      withSourceAsync(t) {
        return this.shouldSkipResolving(t)
          ? Promise.resolve(t)
          : Kt.async(t.file || "")
              .then((n) => n.resolve(t))
              .then((n) => this.withSourceResolved(t, n))
              .catch((n) =>
                this.withSourceResolved(t, { error: n, sourceLine: "" }),
              );
      }
      shouldSkipResolving(t) {
        return t.sourceFile || t.error || (t.file && t.file.indexOf("<") >= 0);
      }
      withSourceResolved(t, n) {
        return (
          n.sourceFile &&
            !n.sourceFile.error &&
            ((n.file = mt(n.sourceFile.path)),
            (n = this.extractEntryMetadata(n))),
          n.sourceLine.includes("// @hide") &&
            ((n.sourceLine = n.sourceLine.replace("// @hide", "")),
            (n.hide = !0)),
          (n.sourceLine.includes("__webpack_require__") ||
            n.sourceLine.includes("/******/ ({")) &&
            (n.thirdParty = !0),
          Zt.assign({ sourceLine: "" }, t, n)
        );
      }
      withSources() {
        return this.map((t) => this.withSource(t));
      }
      withSourcesAsync() {
        return Promise.all(this.items.map((t) => this.withSourceAsync(t))).then(
          (t) => new e(t),
        );
      }
      mergeRepeatedLines() {
        return new e(
          ic(this.items, (t) => t.file + t.line).map((t) =>
            t.items
              .slice(1)
              .reduce(
                (n, r) => (
                  (n.callee =
                    (n.callee || "<anonymous>") +
                    " \u2192 " +
                    (r.callee || "<anonymous>")),
                  (n.calleeShort =
                    (n.calleeShort || "<anonymous>") +
                    " \u2192 " +
                    (r.calleeShort || "<anonymous>")),
                  n
                ),
                Zt.assign({}, t.items[0]),
              ),
          ),
        );
      }
      clean() {
        let t = this.withSources().mergeRepeatedLines();
        return t.filter(t.isClean.bind(t));
      }
      cleanAsync() {
        return this.withSourcesAsync().then(
          (t) => ((t = t.mergeRepeatedLines()), t.filter(t.isClean.bind(t))),
        );
      }
      isClean(t, n) {
        return n === 0 || !(t.thirdParty || t.hide || t.native);
      }
      at(t) {
        return Zt.assign(
          {
            beforeParse: "",
            callee: "<???>",
            index: !1,
            native: !1,
            file: "<???>",
            line: 0,
            column: 0,
          },
          this.items[t],
        );
      }
      asTable(t) {
        let n = (t && t.maxColumnWidths) || this.maxColumnWidths(),
          r = (a, l) => a && (a.length > l ? a.slice(0, l - 1) + "\u2026" : a),
          o = (a, l) => a && (a.length > l ? "\u2026" + a.slice(-(l - 1)) : a),
          i = this.map((a) => [
            "at " + r(a.calleeShort, n.callee),
            o((a.fileShort && a.fileShort + ":" + a.line) || "", n.file),
            r((a.sourceLine || "").trim() || "", n.sourceLine),
          ]);
        return ac(i.items);
      }
      maxColumnWidths() {
        return { callee: 30, file: 60, sourceLine: 80 };
      }
      static resetCache() {
        (Kt.resetCache(), Kt.async.resetCache());
      }
      static locationsEqual(t, n) {
        return t.file === n.file && t.line === n.line && t.column === n.column;
      }
    };
  ["map", "filter", "slice", "concat"].forEach((e) => {
    pt.prototype[e] = function () {
      return new pt(this.items[e].apply(this.items, arguments));
    };
  });
  nr.exports = pt;
});
var $i = D(() => {});
var Qi = D((Uh, Ki) => {
  var mr = typeof Map == "function" && Map.prototype,
    ir =
      Object.getOwnPropertyDescriptor && mr
        ? Object.getOwnPropertyDescriptor(Map.prototype, "size")
        : null,
    rn = mr && ir && typeof ir.get == "function" ? ir.get : null,
    Ri = mr && Map.prototype.forEach,
    pr = typeof Set == "function" && Set.prototype,
    ar =
      Object.getOwnPropertyDescriptor && pr
        ? Object.getOwnPropertyDescriptor(Set.prototype, "size")
        : null,
    on = pr && ar && typeof ar.get == "function" ? ar.get : null,
    Oi = pr && Set.prototype.forEach,
    wc = typeof WeakMap == "function" && WeakMap.prototype,
    wt = wc ? WeakMap.prototype.has : null,
    bc = typeof WeakSet == "function" && WeakSet.prototype,
    bt = bc ? WeakSet.prototype.has : null,
    vc = typeof WeakRef == "function" && WeakRef.prototype,
    Ii = vc ? WeakRef.prototype.deref : null,
    Sc = Boolean.prototype.valueOf,
    xc = Object.prototype.toString,
    Ec = Function.prototype.toString,
    Cc = String.prototype.match,
    gr = String.prototype.slice,
    Ae = String.prototype.replace,
    Ac = String.prototype.toUpperCase,
    Ni = String.prototype.toLowerCase,
    Ui = RegExp.prototype.test,
    Pi = Array.prototype.concat,
    le = Array.prototype.join,
    _c = Array.prototype.slice,
    Fi = Math.floor,
    cr = typeof BigInt == "function" ? BigInt.prototype.valueOf : null,
    lr = Object.getOwnPropertySymbols,
    ur =
      typeof Symbol == "function" && typeof Symbol.iterator == "symbol"
        ? Symbol.prototype.toString
        : null,
    Ke = typeof Symbol == "function" && typeof Symbol.iterator == "object",
    vt =
      typeof Symbol == "function" &&
      Symbol.toStringTag &&
      (typeof Symbol.toStringTag === Ke || !0)
        ? Symbol.toStringTag
        : null,
    Vi = Object.prototype.propertyIsEnumerable,
    zi =
      (typeof Reflect == "function"
        ? Reflect.getPrototypeOf
        : Object.getPrototypeOf) ||
      ([].__proto__ === Array.prototype
        ? function (e) {
            return e.__proto__;
          }
        : null);
  function Di(e, t) {
    if (
      e === 1 / 0 ||
      e === -1 / 0 ||
      e !== e ||
      (e && e > -1e3 && e < 1e3) ||
      Ui.call(/e/, t)
    )
      return t;
    var n = /[0-9](?=(?:[0-9]{3})+(?![0-9]))/g;
    if (typeof e == "number") {
      var r = e < 0 ? -Fi(-e) : Fi(e);
      if (r !== e) {
        var o = String(r),
          i = gr.call(t, o.length + 1);
        return (
          Ae.call(o, n, "$&_") +
          "." +
          Ae.call(Ae.call(i, /([0-9]{3})/g, "$&_"), /_$/, "")
        );
      }
    }
    return Ae.call(t, n, "$&_");
  }
  var dr = $i(),
    Hi = dr.custom,
    Wi = Xi(Hi) ? Hi : null,
    Gi = { __proto__: null, double: '"', single: "'" },
    Mc = { __proto__: null, double: /(["\\])/g, single: /(['\\])/g };
  Ki.exports = function e(t, n, r, o) {
    var i = n || {};
    if (ye(i, "quoteStyle") && !ye(Gi, i.quoteStyle))
      throw new TypeError('option "quoteStyle" must be "single" or "double"');
    if (
      ye(i, "maxStringLength") &&
      (typeof i.maxStringLength == "number"
        ? i.maxStringLength < 0 && i.maxStringLength !== 1 / 0
        : i.maxStringLength !== null)
    )
      throw new TypeError(
        'option "maxStringLength", if provided, must be a positive integer, Infinity, or `null`',
      );
    var a = ye(i, "customInspect") ? i.customInspect : !0;
    if (typeof a != "boolean" && a !== "symbol")
      throw new TypeError(
        "option \"customInspect\", if provided, must be `true`, `false`, or `'symbol'`",
      );
    if (
      ye(i, "indent") &&
      i.indent !== null &&
      i.indent !== "	" &&
      !(parseInt(i.indent, 10) === i.indent && i.indent > 0)
    )
      throw new TypeError(
        'option "indent" must be "\\t", an integer > 0, or `null`',
      );
    if (ye(i, "numericSeparator") && typeof i.numericSeparator != "boolean")
      throw new TypeError(
        'option "numericSeparator", if provided, must be `true` or `false`',
      );
    var l = i.numericSeparator;
    if (typeof t > "u") return "undefined";
    if (t === null) return "null";
    if (typeof t == "boolean") return t ? "true" : "false";
    if (typeof t == "string") return Zi(t, i);
    if (typeof t == "number") {
      if (t === 0) return 1 / 0 / t > 0 ? "0" : "-0";
      var s = String(t);
      return l ? Di(t, s) : s;
    }
    if (typeof t == "bigint") {
      var c = String(t) + "n";
      return l ? Di(t, c) : c;
    }
    var u = typeof i.depth > "u" ? 5 : i.depth;
    if ((typeof r > "u" && (r = 0), r >= u && u > 0 && typeof t == "object"))
      return fr(t) ? "[Array]" : "[Object]";
    var d = Vc(i, r);
    if (typeof o > "u") o = [];
    else if (Yi(o, t) >= 0) return "[Circular]";
    function f(L, z, Y) {
      if ((z && ((o = _c.call(o)), o.push(z)), Y)) {
        var ie = { depth: i.depth };
        return (
          ye(i, "quoteStyle") && (ie.quoteStyle = i.quoteStyle),
          e(L, ie, r + 1, o)
        );
      }
      return e(L, i, r + 1, o);
    }
    if (typeof t == "function" && !Bi(t)) {
      var h = Pc(t),
        g = nn(t, f);
      return (
        "[Function" +
        (h ? ": " + h : " (anonymous)") +
        "]" +
        (g.length > 0 ? " { " + le.call(g, ", ") + " }" : "")
      );
    }
    if (Xi(t)) {
      var p = Ke
        ? Ae.call(String(t), /^(Symbol\(.*\))_[^)]*$/, "$1")
        : ur.call(t);
      return typeof t == "object" && !Ke ? yt(p) : p;
    }
    if (Bc(t)) {
      for (
        var m = "<" + Ni.call(String(t.nodeName)),
          y = t.attributes || [],
          b = 0;
        b < y.length;
        b++
      )
        m += " " + y[b].name + "=" + ji(Lc(y[b].value), "double", i);
      return (
        (m += ">"),
        t.childNodes && t.childNodes.length && (m += "..."),
        (m += "</" + Ni.call(String(t.nodeName)) + ">"),
        m
      );
    }
    if (fr(t)) {
      if (t.length === 0) return "[]";
      var v = nn(t, f);
      return d && !Uc(v)
        ? "[" + hr(v, d) + "]"
        : "[ " + le.call(v, ", ") + " ]";
    }
    if (Tc(t)) {
      var w = nn(t, f);
      return !("cause" in Error.prototype) &&
        "cause" in t &&
        !Vi.call(t, "cause")
        ? "{ [" +
            String(t) +
            "] " +
            le.call(Pi.call("[cause]: " + f(t.cause), w), ", ") +
            " }"
        : w.length === 0
          ? "[" + String(t) + "]"
          : "{ [" + String(t) + "] " + le.call(w, ", ") + " }";
    }
    if (typeof t == "object" && a) {
      if (Wi && typeof t[Wi] == "function" && dr)
        return dr(t, { depth: u - r });
      if (a !== "symbol" && typeof t.inspect == "function") return t.inspect();
    }
    if (Fc(t)) {
      var x = [];
      return (
        Ri &&
          Ri.call(t, function (L, z) {
            x.push(f(z, t, !0) + " => " + f(L, t));
          }),
        qi("Map", rn.call(t), x, d)
      );
    }
    if (Hc(t)) {
      var A = [];
      return (
        Oi &&
          Oi.call(t, function (L) {
            A.push(f(L, t));
          }),
        qi("Set", on.call(t), A, d)
      );
    }
    if (zc(t)) return sr("WeakMap");
    if (Wc(t)) return sr("WeakSet");
    if (Dc(t)) return sr("WeakRef");
    if (Rc(t)) return yt(f(Number(t)));
    if (Ic(t)) return yt(f(cr.call(t)));
    if (Oc(t)) return yt(Sc.call(t));
    if ($c(t)) return yt(f(String(t)));
    if (typeof window < "u" && t === window) return "{ [object Window] }";
    if (
      (typeof globalThis < "u" && t === globalThis) ||
      (typeof global < "u" && t === global)
    )
      return "{ [object globalThis] }";
    if (!kc(t) && !Bi(t)) {
      var S = nn(t, f),
        E = zi
          ? zi(t) === Object.prototype
          : t instanceof Object || t.constructor === Object,
        k = t instanceof Object ? "" : "null prototype",
        U =
          !E && vt && Object(t) === t && vt in t
            ? gr.call(_e(t), 8, -1)
            : k
              ? "Object"
              : "",
        F =
          E || typeof t.constructor != "function"
            ? ""
            : t.constructor.name
              ? t.constructor.name + " "
              : "",
        T =
          F +
          (U || k
            ? "[" + le.call(Pi.call([], U || [], k || []), ": ") + "] "
            : "");
      return S.length === 0
        ? T + "{}"
        : d
          ? T + "{" + hr(S, d) + "}"
          : T + "{ " + le.call(S, ", ") + " }";
    }
    return String(t);
  };
  function ji(e, t, n) {
    var r = n.quoteStyle || t,
      o = Gi[r];
    return o + e + o;
  }
  function Lc(e) {
    return Ae.call(String(e), /"/g, "&quot;");
  }
  function Ie(e) {
    return !vt || !(typeof e == "object" && (vt in e || typeof e[vt] < "u"));
  }
  function fr(e) {
    return _e(e) === "[object Array]" && Ie(e);
  }
  function kc(e) {
    return _e(e) === "[object Date]" && Ie(e);
  }
  function Bi(e) {
    return _e(e) === "[object RegExp]" && Ie(e);
  }
  function Tc(e) {
    return _e(e) === "[object Error]" && Ie(e);
  }
  function $c(e) {
    return _e(e) === "[object String]" && Ie(e);
  }
  function Rc(e) {
    return _e(e) === "[object Number]" && Ie(e);
  }
  function Oc(e) {
    return _e(e) === "[object Boolean]" && Ie(e);
  }
  function Xi(e) {
    if (Ke) return e && typeof e == "object" && e instanceof Symbol;
    if (typeof e == "symbol") return !0;
    if (!e || typeof e != "object" || !ur) return !1;
    try {
      return (ur.call(e), !0);
    } catch {}
    return !1;
  }
  function Ic(e) {
    if (!e || typeof e != "object" || !cr) return !1;
    try {
      return (cr.call(e), !0);
    } catch {}
    return !1;
  }
  var Nc =
    Object.prototype.hasOwnProperty ||
    function (e) {
      return e in this;
    };
  function ye(e, t) {
    return Nc.call(e, t);
  }
  function _e(e) {
    return xc.call(e);
  }
  function Pc(e) {
    if (e.name) return e.name;
    var t = Cc.call(Ec.call(e), /^function\s*([\w$]+)/);
    return t ? t[1] : null;
  }
  function Yi(e, t) {
    if (e.indexOf) return e.indexOf(t);
    for (var n = 0, r = e.length; n < r; n++) if (e[n] === t) return n;
    return -1;
  }
  function Fc(e) {
    if (!rn || !e || typeof e != "object") return !1;
    try {
      rn.call(e);
      try {
        on.call(e);
      } catch {
        return !0;
      }
      return e instanceof Map;
    } catch {}
    return !1;
  }
  function zc(e) {
    if (!wt || !e || typeof e != "object") return !1;
    try {
      wt.call(e, wt);
      try {
        bt.call(e, bt);
      } catch {
        return !0;
      }
      return e instanceof WeakMap;
    } catch {}
    return !1;
  }
  function Dc(e) {
    if (!Ii || !e || typeof e != "object") return !1;
    try {
      return (Ii.call(e), !0);
    } catch {}
    return !1;
  }
  function Hc(e) {
    if (!on || !e || typeof e != "object") return !1;
    try {
      on.call(e);
      try {
        rn.call(e);
      } catch {
        return !0;
      }
      return e instanceof Set;
    } catch {}
    return !1;
  }
  function Wc(e) {
    if (!bt || !e || typeof e != "object") return !1;
    try {
      bt.call(e, bt);
      try {
        wt.call(e, wt);
      } catch {
        return !0;
      }
      return e instanceof WeakSet;
    } catch {}
    return !1;
  }
  function Bc(e) {
    return !e || typeof e != "object"
      ? !1
      : typeof HTMLElement < "u" && e instanceof HTMLElement
        ? !0
        : typeof e.nodeName == "string" && typeof e.getAttribute == "function";
  }
  function Zi(e, t) {
    if (e.length > t.maxStringLength) {
      var n = e.length - t.maxStringLength,
        r = "... " + n + " more character" + (n > 1 ? "s" : "");
      return Zi(gr.call(e, 0, t.maxStringLength), t) + r;
    }
    var o = Mc[t.quoteStyle || "single"];
    o.lastIndex = 0;
    var i = Ae.call(Ae.call(e, o, "\\$1"), /[\x00-\x1f]/g, qc);
    return ji(i, "single", t);
  }
  function qc(e) {
    var t = e.charCodeAt(0),
      n = { 8: "b", 9: "t", 10: "n", 12: "f", 13: "r" }[t];
    return n ? "\\" + n : "\\x" + (t < 16 ? "0" : "") + Ac.call(t.toString(16));
  }
  function yt(e) {
    return "Object(" + e + ")";
  }
  function sr(e) {
    return e + " { ? }";
  }
  function qi(e, t, n, r) {
    var o = r ? hr(n, r) : le.call(n, ", ");
    return e + " (" + t + ") {" + o + "}";
  }
  function Uc(e) {
    for (var t = 0; t < e.length; t++)
      if (
        Yi(
          e[t],
          `
`,
        ) >= 0
      )
        return !1;
    return !0;
  }
  function Vc(e, t) {
    var n;
    if (e.indent === "	") n = "	";
    else if (typeof e.indent == "number" && e.indent > 0)
      n = le.call(Array(e.indent + 1), " ");
    else return null;
    return { base: n, prev: le.call(Array(t + 1), n) };
  }
  function hr(e, t) {
    if (e.length === 0) return "";
    var n =
      `
` +
      t.prev +
      t.base;
    return (
      n +
      le.call(e, "," + n) +
      `
` +
      t.prev
    );
  }
  function nn(e, t) {
    var n = fr(e),
      r = [];
    if (n) {
      r.length = e.length;
      for (var o = 0; o < e.length; o++) r[o] = ye(e, o) ? t(e[o], e) : "";
    }
    var i = typeof lr == "function" ? lr(e) : [],
      a;
    if (Ke) {
      a = {};
      for (var l = 0; l < i.length; l++) a["$" + i[l]] = i[l];
    }
    for (var s in e)
      ye(e, s) &&
        ((n && String(Number(s)) === s && s < e.length) ||
          (Ke && a["$" + s] instanceof Symbol) ||
          (Ui.call(/[^\w$]/, s)
            ? r.push(t(s, e) + ": " + t(e[s], e))
            : r.push(s + ": " + t(e[s], e))));
    if (typeof lr == "function")
      for (var c = 0; c < i.length; c++)
        Vi.call(e, i[c]) && r.push("[" + t(i[c]) + "]: " + t(e[i[c]], e));
    return r;
  }
});
function cu(e) {
  if (e === !0) return "soft";
  if (e === !1) return "disabled";
  if (typeof e == "string") {
    let t = e.toLowerCase().trim();
    if (t === "auto") return "auto";
    if (t === "full") return "full";
    if (t === "soft" || t === "disabled") return t;
  }
  return "soft";
}
function uu(e = "soft") {
  switch (
    ((C.session.__counterEpoch = (C.session.__counterEpoch || 0) + 1), e)
  ) {
    case "auto": {
      ((C.session.styleMap = new Map()), (C.session.nodeMap = new Map()));
      return;
    }
    case "soft": {
      ((C.session.styleMap = new Map()),
        (C.session.nodeMap = new Map()),
        (C.session.styleCache = new WeakMap()));
      return;
    }
    case "full":
      return;
    case "disabled": {
      ((C.session.styleMap = new Map()),
        (C.session.nodeMap = new Map()),
        (C.session.styleCache = new WeakMap()),
        (C.computedStyle = new WeakMap()),
        (C.baseStyle = new ee(50)),
        (C.defaultStyle = new ee(30)),
        (C.image = new ee(100)),
        (C.background = new ee(100)),
        (C.resource = new ee(150)),
        (C.font = new Set()));
      return;
    }
    default: {
      ((C.session.styleMap = new Map()),
        (C.session.nodeMap = new Map()),
        (C.session.styleCache = new WeakMap()));
      return;
    }
  }
}
function Xr(e) {
  let t = e.match(/url\((['"]?)(.*?)(\1)\)/);
  if (!t) return null;
  let n = t[2].trim();
  return n.startsWith("#") ? null : n;
}
function du(e) {
  if (!e || e === "none") return "";
  let t = e.replace(/translate[XY]?\([^)]*\)/g, "");
  return (
    (t = t.replace(/matrix\(([^)]+)\)/g, (n, r) => {
      let o = r.split(",").map((i) => i.trim());
      return o.length !== 6
        ? `matrix(${r})`
        : ((o[4] = "0"), (o[5] = "0"), `matrix(${o.join(", ")})`);
    })),
    (t = t.replace(/matrix3d\(([^)]+)\)/g, (n, r) => {
      let o = r.split(",").map((i) => i.trim());
      return o.length !== 16
        ? `matrix3d(${r})`
        : ((o[12] = "0"), (o[13] = "0"), `matrix3d(${o.join(", ")})`);
    })),
    t.trim().replace(/\s{2,}/g, " ")
  );
}
function xn(e) {
  if (/%[0-9A-Fa-f]{2}/.test(e)) return e;
  try {
    return encodeURI(e);
  } catch {
    return e;
  }
}
function fu(e, t) {
  if (!e || /^(data|blob|about|#)/i.test(e.trim())) return e;
  try {
    let n =
      t ||
      (typeof document < "u" &&
        (document.baseURI || document.location?.href)) ||
      "http://localhost/";
    return new URL(e, n).href;
  } catch {
    return e;
  }
}
function hu(e = "[snapDOM]", { ttlMs: t = 5 * 6e4, maxEntries: n = 12 } = {}) {
  let r = new Map(),
    o = 0;
  function i(a, l, s) {
    if (o >= n) return;
    let c = Date.now();
    (r.get(l) || 0) > c ||
      (r.set(l, c + t),
      o++,
      a === "warn" && console && console.warn
        ? console.warn(`${e} ${s}`)
        : console && console.error && console.error(`${e} ${s}`));
  }
  return {
    warnOnce(a, l) {
      i("warn", a, l);
    },
    errorOnce(a, l) {
      i("error", a, l);
    },
    reset() {
      (r.clear(), (o = 0));
    },
  };
}
function mu(e) {
  return /^data:|^blob:|^about:blank$/i.test(e);
}
function pu(e, t) {
  try {
    let n =
        typeof location < "u" && location.href
          ? location.href
          : "http://localhost/",
      r = t.includes("{url}") ? t.split("{url}")[0] : t,
      o = new URL(r || ".", n),
      i = new URL(e, n);
    if (i.origin === o.origin) return !0;
    let a = i.searchParams;
    if (a && (a.has("url") || a.has("target"))) return !0;
  } catch {}
  return !1;
}
function gu(e, t) {
  if (!t || mu(e) || pu(e, t)) return !1;
  try {
    let n =
        typeof location < "u" && location.href
          ? location.href
          : "http://localhost/",
      r = new URL(e, n);
    return typeof location < "u" ? r.origin !== location.origin : !0;
  } catch {
    return !!t;
  }
}
function yu(e, t) {
  if (!t) return e;
  if (t.includes("{url}"))
    return t.replace("{urlRaw}", xn(e)).replace("{url}", encodeURIComponent(e));
  if (/[?&]url=?$/.test(t)) return `${t}${encodeURIComponent(e)}`;
  if (t.endsWith("?")) return `${t}url=${encodeURIComponent(e)}`;
  if (t.endsWith("/")) return `${t}${xn(e)}`;
  let n = t.includes("?") ? "&" : "?";
  return `${t}${n}url=${encodeURIComponent(e)}`;
}
function za(e) {
  return new Promise((t, n) => {
    let r = new FileReader();
    ((r.onload = () => t(String(r.result || ""))),
      (r.onerror = () => n(new Error("read_failed"))),
      r.readAsDataURL(e));
  });
}
function wu(e, t) {
  return [
    t.as || "blob",
    t.timeout ?? 3e3,
    t.useProxy || "",
    t.errorTTL ?? 8e3,
    e,
  ].join("|");
}
async function re(e, t = {}) {
  let n = t.as ?? "blob",
    r = t.timeout ?? 3e3,
    o = t.useProxy || "",
    i = t.errorTTL ?? 8e3,
    a = t.headers || {},
    l = !!t.silent;
  if (/^data:/i.test(e))
    try {
      if (n === "text")
        return { ok: !0, data: String(e), status: 200, url: e, fromCache: !1 };
      if (n === "dataURL")
        return {
          ok: !0,
          data: String(e),
          status: 200,
          url: e,
          fromCache: !1,
          mime: String(e).slice(5).split(";")[0] || "",
        };
      let [, m = "", y = ""] = String(e).match(/^data:([^,]*),(.*)$/) || [],
        b = /;base64/i.test(m) ? atob(y) : decodeURIComponent(y),
        v = new Uint8Array([...b].map((x) => x.charCodeAt(0))),
        w = new Blob([v], { type: (m || "").split(";")[0] || "" });
      return {
        ok: !0,
        data: w,
        status: 200,
        url: e,
        fromCache: !1,
        mime: w.type || "",
      };
    } catch {
      return {
        ok: !1,
        data: null,
        status: 0,
        url: e,
        fromCache: !1,
        reason: "special_url_error",
      };
    }
  if (/^blob:/i.test(e))
    try {
      let m = await fetch(e);
      if (!m.ok)
        return {
          ok: !1,
          data: null,
          status: m.status,
          url: e,
          fromCache: !1,
          reason: "http_error",
        };
      let y = await m.blob(),
        b = y.type || m.headers.get("content-type") || "";
      return n === "dataURL"
        ? {
            ok: !0,
            data: await za(y),
            status: m.status,
            url: e,
            fromCache: !1,
            mime: b,
          }
        : n === "text"
          ? {
              ok: !0,
              data: await y.text(),
              status: m.status,
              url: e,
              fromCache: !1,
              mime: b,
            }
          : {
              ok: !0,
              data: y,
              status: m.status,
              url: e,
              fromCache: !1,
              mime: b,
            };
    } catch {
      return {
        ok: !1,
        data: null,
        status: 0,
        url: e,
        fromCache: !1,
        reason: "network",
      };
    }
  if (/^about:blank$/i.test(e))
    return n === "dataURL"
      ? {
          ok: !0,
          data: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR4nGMAAQAABQABDQottAAAAABJRU5ErkJggg==",
          status: 200,
          url: e,
          fromCache: !1,
          mime: "image/png",
        }
      : {
          ok: !0,
          data: n === "text" ? "" : new Blob([]),
          status: 200,
          url: e,
          fromCache: !1,
        };
  let s = wu(e, { as: n, timeout: r, useProxy: o, errorTTL: i }),
    c = Mt.get(s);
  if (c && c.until > Date.now()) return { ...c.result, fromCache: !0 };
  c && Mt.delete(s);
  let u = gn.get(s);
  if (u) return u;
  let d = gu(e, o) ? yu(e, o) : e,
    f = t.credentials;
  if (!f)
    try {
      let m =
          typeof location < "u" && location.href
            ? location.href
            : "http://localhost/",
        y = new URL(e, m);
      f =
        typeof location < "u" && y.origin === location.origin
          ? "include"
          : "omit";
    } catch {
      f = "omit";
    }
  let h = new AbortController(),
    g = setTimeout(() => h.abort("timeout"), r),
    p = (async () => {
      try {
        let m = await fetch(d, {
          signal: h.signal,
          credentials: f,
          headers: a,
        });
        if (!m.ok) {
          let v = {
            ok: !1,
            data: null,
            status: m.status,
            url: d,
            fromCache: !1,
            reason: "http_error",
          };
          if ((i > 0 && Mt.set(s, { until: Date.now() + i, result: v }), !l)) {
            let w = `${m.status} ${m.statusText || ""}`.trim();
            Pr.warnOnce(
              `http:${m.status}:${n}:${new URL(e, location?.href ?? "http://localhost/").origin}`,
              `HTTP error ${w} while fetching ${n} ${e}`,
            );
          }
          return (t.onError && t.onError(v), v);
        }
        if (n === "text")
          return {
            ok: !0,
            data: await m.text(),
            status: m.status,
            url: d,
            fromCache: !1,
          };
        let y = await m.blob(),
          b = y.type || m.headers.get("content-type") || "";
        return n === "dataURL"
          ? {
              ok: !0,
              data: await za(y),
              status: m.status,
              url: d,
              fromCache: !1,
              mime: b,
            }
          : {
              ok: !0,
              data: y,
              status: m.status,
              url: d,
              fromCache: !1,
              mime: b,
            };
      } catch (m) {
        let y =
            m && typeof m == "object" && "name" in m && m.name === "AbortError"
              ? String(m.message || "").includes("timeout")
                ? "timeout"
                : "abort"
              : "network",
          b = {
            ok: !1,
            data: null,
            status: 0,
            url: d,
            fromCache: !1,
            reason: y,
          };
        if (
          (!/^blob:/i.test(e) &&
            i > 0 &&
            Mt.set(s, { until: Date.now() + i, result: b }),
          !l)
        ) {
          let v = `${y}:${n}:${new URL(e, location?.href ?? "http://localhost/").origin}`,
            w =
              y === "timeout"
                ? `Timeout after ${r}ms. Consider increasing timeout or using a proxy for ${e}`
                : y === "abort"
                  ? `Request aborted while fetching ${n} ${e}`
                  : `Network/CORS issue while fetching ${n} ${e}. A proxy may be required`;
          Pr.errorOnce(v, w);
        }
        return (t.onError && t.onError(b), b);
      } finally {
        (clearTimeout(g), gn.delete(s));
      }
    })();
  return (gn.set(s, p), p);
}
async function sl(e, t = {}) {
  if (
    /^((repeating-)?(linear|radial|conic)-gradient)\(/i.test(e) ||
    e.trim() === "none"
  )
    return e;
  let n = Xr(e);
  if (!n) return e;
  let r = fu(n),
    o = xn(r);
  if (C.background.has(o)) {
    let i = C.background.get(o);
    return i ? `url("${i}")` : "none";
  }
  try {
    let i = await re(o, { as: "dataURL", useProxy: t.useProxy });
    return i.ok
      ? (C.background.set(o, i.data), `url("${i.data}")`)
      : (C.background.set(o, null), "none");
  } catch {
    return (C.background.set(o, null), "none");
  }
}
function vu(e) {
  if (((e = String(e).toLowerCase()), Zr.has(e))) {
    let i = {};
    return (C.defaultStyle.set(e, i), i);
  }
  if (C.defaultStyle.has(e)) return C.defaultStyle.get(e);
  let t = document.getElementById("snapdom-sandbox");
  t ||
    ((t = document.createElement("div")),
    (t.id = "snapdom-sandbox"),
    t.setAttribute("data-snapdom-sandbox", "true"),
    t.setAttribute("aria-hidden", "true"),
    (t.style.position = "absolute"),
    (t.style.left = "-9999px"),
    (t.style.top = "-9999px"),
    (t.style.width = "0px"),
    (t.style.height = "0px"),
    (t.style.overflow = "hidden"),
    document.body.appendChild(t));
  let n = document.createElement(e);
  ((n.style.all = "initial"), t.appendChild(n));
  let r = getComputedStyle(n),
    o = {};
  for (let i of r) {
    if (Yr(i)) continue;
    let a = r.getPropertyValue(i);
    o[i] = a;
  }
  return (t.removeChild(n), C.defaultStyle.set(e, o), o);
}
function Yr(e) {
  let t = String(e).toLowerCase();
  return !!(fl.has(t) || dl.test(t) || ul.test(t));
}
function Fr(e, t) {
  if (((t = String(t || "").toLowerCase()), Zr.has(t))) return "";
  let n = [],
    r = vu(t),
    o =
      (e.display || "").toLowerCase() === "inline" ||
      new Set([
        "span",
        "small",
        "em",
        "strong",
        "b",
        "i",
        "u",
        "s",
        "code",
        "cite",
        "mark",
        "sub",
        "sup",
      ]).has(t);
  for (let [i, a] of Object.entries(e)) {
    if (
      Yr(i) ||
      (o && (i === "width" || i === "min-width" || i === "max-width"))
    )
      continue;
    let l = r[i];
    a && a !== l && n.push(`${i}:${a}`);
  }
  return (n.sort(), n.join(";"));
}
function Su(e) {
  let t = new Set();
  return e.nodeType !== Node.ELEMENT_NODE &&
    e.nodeType !== Node.DOCUMENT_FRAGMENT_NODE
    ? []
    : (e.tagName && t.add(e.tagName.toLowerCase()),
      typeof e.querySelectorAll == "function" &&
        e.querySelectorAll("*").forEach((n) => t.add(n.tagName.toLowerCase())),
      Array.from(t));
}
function xu(e) {
  let t = new Map();
  for (let r of e) {
    let o = C.defaultStyle.get(r);
    if (!o) continue;
    let i = Object.entries(o)
      .map(([a, l]) => `${a}:${l};`)
      .sort()
      .join("");
    i && (t.has(i) || t.set(i, []), t.get(i).push(r));
  }
  let n = "";
  for (let [r, o] of t.entries())
    n += `${o.join(",")} { ${r} }
`;
  return n;
}
function Eu(e) {
  let t = Array.from(new Set(e.values())).filter(Boolean).sort(),
    n = new Map(),
    r = 1;
  for (let o of t) n.set(o, `c${r++}`);
  return n;
}
function Cu(e) {
  try {
    let t = e?.ownerDocument;
    if (!t) return typeof window < "u" ? window : null;
    let n = t.defaultView;
    if (n && typeof n.getComputedStyle == "function") return n;
    if (typeof window < "u" && window.frames)
      for (let r = 0; r < window.frames.length; r++)
        try {
          if (window.frames[r]?.document === t) return window.frames[r];
        } catch {}
  } catch {}
  return typeof window < "u" ? window : null;
}
function Se(e, t = null) {
  let n = () => {
    let i = { length: 0, getPropertyValue: () => "", item: () => "" };
    return ((i[Symbol.iterator] = function* () {}), i);
  };
  if (!(e instanceof Element)) {
    let i = typeof window < "u" ? window : null;
    if (i && typeof i.getComputedStyle == "function")
      try {
        return i.getComputedStyle(e, t) || n();
      } catch {
        return n();
      }
    return n();
  }
  let r = C.computedStyle.get(e);
  r || ((r = new Map()), C.computedStyle.set(e, r));
  let o = r.get(t);
  if (!o) {
    let i = Cu(e),
      a = null;
    try {
      a =
        i && typeof i.getComputedStyle == "function"
          ? i.getComputedStyle(e, t)
          : null;
    } catch {}
    if (
      !a &&
      typeof window < "u" &&
      typeof window.getComputedStyle == "function"
    )
      try {
        e.ownerDocument === document && (a = window.getComputedStyle(e, t));
      } catch {}
    ((o = a || n()), r.set(t, o));
  }
  return o;
}
function Da(e) {
  let t = {};
  for (let n of e) t[n] = e.getPropertyValue(n);
  return t;
}
function zr(e) {
  let t = [],
    n = 0,
    r = 0;
  for (let o = 0; o < e.length; o++) {
    let i = e[o];
    (i === "(" && n++,
      i === ")" && n--,
      i === "," && n === 0 && (t.push(e.slice(r, o).trim()), (r = o + 1)));
  }
  return (t.push(e.slice(r).trim()), t);
}
function rt(e, { fast: t = !1 } = {}) {
  if (t) return e();
  "requestIdleCallback" in window
    ? requestIdleCallback(e, { timeout: 50 })
    : setTimeout(e, 1);
}
function _u() {
  if (typeof navigator > "u") return !1;
  if (navigator.userAgentData)
    return navigator.userAgentData.platform === "iOS";
  let e = navigator.userAgent || "",
    t = /iPhone|iPad|iPod/.test(e),
    n = navigator.maxTouchPoints > 2 && /Macintosh/.test(e);
  return t || n;
}
function Pe() {
  if (typeof navigator > "u") return !1;
  let e = navigator.userAgent || "",
    t = e.toLowerCase(),
    n =
      t.includes("safari") &&
      !t.includes("chrome") &&
      !t.includes("crios") &&
      !t.includes("fxios") &&
      !t.includes("android"),
    r = /applewebkit/i.test(e),
    o = /mobile/i.test(e),
    i = !/safari/i.test(e),
    a = r && o && i,
    l = /(micromessenger|wxwork|wecom|windowswechat|macwechat)/i.test(e),
    s = /(baiduboxapp|baidubrowser|baidusearch|baiduboxlite)/i.test(t),
    c = /ipad|iphone|ipod/.test(t) && r;
  return n || a || l || s || c;
}
function Mu() {
  if (typeof navigator > "u") return !1;
  let e = (navigator.userAgent || "").toLowerCase();
  return e.includes("firefox") || e.includes("fxios");
}
function O(e, t, n) {
  let r = e && typeof e == "object" && (e.options || e);
  r &&
    r.debug &&
    (n !== void 0
      ? console.warn("[snapdom]", t, n)
      : console.warn("[snapdom]", t));
}
function Lu(e) {
  return typeof e == "string" && /^data:image\/svg\+xml/i.test(e);
}
function ku(e) {
  let t = e.indexOf(",");
  return t >= 0 ? decodeURIComponent(e.slice(t + 1)) : "";
}
function Tu(e) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(e)}`;
}
function $u(e) {
  let t = [],
    n = "",
    r = 0;
  for (let o = 0; o < e.length; o++) {
    let i = e[o];
    (i === "(" && r++,
      i === ")" && (r = Math.max(0, r - 1)),
      i === ";" && r === 0 ? (t.push(n), (n = "")) : (n += i));
  }
  return (n.trim() && t.push(n), t.map((o) => o.trim()).filter(Boolean));
}
function Ru(e) {
  let t = [],
    n = "",
    r = 0;
  for (let i = 0; i < e.length; i++) {
    let a = e[i];
    (a === "(" && r++,
      a === ")" && (r = Math.max(0, r - 1)),
      a === "," && r === 0 ? (t.push(n.trim()), (n = "")) : (n += a));
  }
  n.trim() && t.push(n.trim());
  let o = [];
  for (let i of t) {
    if (/\binset\b/i.test(i)) continue;
    let a = i.match(/-?\d+(?:\.\d+)?px/gi) || [],
      [l = "0px", s = "0px", c = "0px"] = a,
      u = i
        .replace(/-?\d+(?:\.\d+)?px/gi, "")
        .replace(/\binset\b/gi, "")
        .trim()
        .replace(/\s{2,}/g, " "),
      d = !!u && u !== ",";
    o.push(`drop-shadow(${l} ${s} ${c}${d ? ` ${u}` : ""})`);
  }
  return o.join(" ");
}
function gl(e) {
  let t = $u(e),
    n = null,
    r = null,
    o = null,
    i = [];
  for (let l of t) {
    let s = l.indexOf(":");
    if (s < 0) continue;
    let c = l.slice(0, s).trim().toLowerCase(),
      u = l.slice(s + 1).trim();
    c === "box-shadow"
      ? (o = u)
      : c === "filter"
        ? (n = u)
        : c === "-webkit-filter"
          ? (r = u)
          : i.push([c, u]);
  }
  if (o) {
    let l = Ru(o);
    l && ((n = n ? `${n} ${l}` : l), (r = r ? `${r} ${l}` : l));
  }
  let a = [...i];
  return (
    n && a.push(["filter", n]),
    r && a.push(["-webkit-filter", r]),
    a.map(([l, s]) => `${l}:${s}`).join(";")
  );
}
function Ou(e) {
  return e.replace(/([^{}]+)\{([^}]*)\}/g, (t, n, r) => `${n}{${gl(r)}}`);
}
function Iu(e) {
  return (
    (e = e.replace(/<style[^>]*>([\s\S]*?)<\/style>/gi, (t, n) =>
      t.replace(n, Ou(n)),
    )),
    (e = e.replace(
      /style=(['"])([\s\S]*?)\1/gi,
      (t, n, r) => `style=${n}${gl(r)}${n}`,
    )),
    e
  );
}
function Nu(e) {
  if (!Pe() || !Lu(e)) return e;
  try {
    let t = ku(e),
      n = Iu(t);
    return Tu(n);
  } catch {
    return e;
  }
}
async function An(e, t) {
  let {
    width: n,
    height: r,
    scale: o = 1,
    dpr: i = 1,
    meta: a = {},
    backgroundColor: l,
  } = t;
  e = Nu(e);
  let s = new Image();
  ((s.loading = "eager"),
    (s.decoding = "sync"),
    (s.crossOrigin = "anonymous"),
    (s.src = e),
    await s.decode());
  let c = s.naturalWidth,
    u = s.naturalHeight,
    d = Number.isFinite(a.w0) ? a.w0 : c,
    f = Number.isFinite(a.h0) ? a.h0 : u,
    h,
    g,
    p = Number.isFinite(n),
    m = Number.isFinite(r);
  if (p && m) ((h = Math.max(1, n)), (g = Math.max(1, r)));
  else if (p) {
    let v = n / Math.max(1, d);
    ((h = n), (g = f * v));
  } else if (m) {
    let v = r / Math.max(1, f);
    ((g = r), (h = d * v));
  } else ((h = c), (g = u));
  ((h = h * o), (g = g * o));
  let y = document.createElement("canvas");
  ((y.width = h * i),
    (y.height = g * i),
    (y.style.width = `${h}px`),
    (y.style.height = `${g}px`));
  let b = y.getContext("2d");
  return (
    i !== 1 && b.scale(i, i),
    l && (b.save(), (b.fillStyle = l), b.fillRect(0, 0, h, g), b.restore()),
    b.drawImage(s, 0, 0, h, g),
    y
  );
}
async function yl(e, t) {
  let n = await An(e, t),
    r = new Image();
  return (
    (r.src = n.toDataURL(`image/${t.format}`, t.quality)),
    await r.decode(),
    (r.style.width = `${n.width / t.dpr}px`),
    (r.style.height = `${n.height / t.dpr}px`),
    r
  );
}
async function Ha(e, t) {
  let { scale: n = 1, width: r, height: o, meta: i = {} } = t,
    a = Number.isFinite(r),
    l = Number.isFinite(o),
    s = (Number.isFinite(n) && n !== 1) || a || l;
  if (Pe() && s)
    return await yl(e, { ...t, format: "png", quality: 1, meta: i });
  let c = new Image();
  if (
    ((c.decoding = "sync"),
    (c.loading = "eager"),
    (c.src = e),
    await c.decode(),
    a && l)
  )
    ((c.style.width = `${r}px`), (c.style.height = `${o}px`));
  else if (a) {
    let u = Number.isFinite(i.w0) ? i.w0 : c.naturalWidth,
      d = Number.isFinite(i.h0) ? i.h0 : c.naturalHeight,
      f = r / Math.max(1, u);
    ((c.style.width = `${r}px`), (c.style.height = `${Math.round(d * f)}px`));
  } else if (l) {
    let u = Number.isFinite(i.w0) ? i.w0 : c.naturalWidth,
      d = Number.isFinite(i.h0) ? i.h0 : c.naturalHeight,
      f = o / Math.max(1, d);
    ((c.style.height = `${o}px`), (c.style.width = `${Math.round(u * f)}px`));
  } else {
    let u = Math.round(c.naturalWidth * n),
      d = Math.round(c.naturalHeight * n);
    if (
      ((c.style.width = `${u}px`),
      (c.style.height = `${d}px`),
      typeof e == "string" && e.startsWith("data:image/svg+xml"))
    )
      try {
        let f = decodeURIComponent(e.split(",")[1])
          .replace(/width="[^"]*"/, `width="${u}"`)
          .replace(/height="[^"]*"/, `height="${d}"`);
        ((e = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(f)}`),
          (c.src = e));
      } catch (f) {
        O(t, "SVG width/height patch in toImg failed", f);
      }
  }
  return c;
}
async function bl(e, t) {
  let n = t.type;
  if (n === "svg") {
    let o = decodeURIComponent(e.split(",")[1]);
    return new Blob([o], { type: "image/svg+xml" });
  }
  let r = await An(e, t);
  return new Promise((o) => r.toBlob((i) => o(i), `image/${n}`, t.quality));
}
async function Ba(e, t) {
  let n = new File([e], t, { type: e.type });
  if (!navigator.canShare?.({ files: [n] })) return !1;
  try {
    await navigator.share({ files: [n], title: t });
  } catch (r) {
    if (r.name !== "AbortError") return !1;
  }
  return !0;
}
async function Pu(e, t) {
  let n = new Set(["png", "jpeg", "jpg", "webp", "svg"]),
    r = (t?.type || "").toLowerCase(),
    o = n.has(r) ? r : "",
    i = (t?.format || o || "").toLowerCase(),
    a = i === "jpg" ? "jpeg" : i || "png",
    l = t?.filename || `snapdom.${a}`,
    s = { ...(t || {}), format: a, type: a };
  s.dpr = 1;
  let c = _u();
  if (a === "svg") {
    let f = await bl(e, { ...s, type: "svg" });
    if (c && (await Ba(f, l))) return;
    let h = URL.createObjectURL(f),
      g = document.createElement("a");
    ((g.href = h),
      (g.download = l),
      document.body.appendChild(g),
      g.click(),
      URL.revokeObjectURL(h),
      g.remove());
    return;
  }
  let u = await An(e, s);
  if (c) {
    let f = `image/${a}`,
      h = await new Promise((g) => u.toBlob(g, f, t?.quality));
    if (h && (await Ba(h, l))) return;
  }
  let d = document.createElement("a");
  ((d.href = u.toDataURL(`image/${a}`, t?.quality)),
    (d.download = l),
    document.body.appendChild(d),
    d.click(),
    d.remove());
}
function Lt() {
  (Hr++, Tt.size > zu && Tt.clear());
}
function Du(e = document.documentElement) {
  if (!Ua) {
    Ua = !0;
    try {
      new MutationObserver(() => Lt()).observe(e, {
        subtree: !0,
        childList: !0,
        characterData: !0,
        attributes: !0,
      });
    } catch {}
    try {
      new MutationObserver(() => Lt()).observe(document.head, {
        subtree: !0,
        childList: !0,
        characterData: !0,
        attributes: !0,
      });
    } catch {}
    try {
      let t = document.fonts;
      t &&
        (t.addEventListener?.("loadingdone", Lt),
        t.ready?.then(() => Lt()).catch(() => {}));
    } catch {}
  }
}
function Hu(e, t = {}) {
  let n = {},
    r = e.getPropertyValue("visibility"),
    o = t.excludeStyleProps;
  for (let d = 0; d < e.length; d++) {
    let f = e[d];
    if (
      Yr(f) ||
      (o &&
        ((o instanceof RegExp && o.test(f)) ||
          (typeof o == "function" && o(f))))
    )
      continue;
    let h = e.getPropertyValue(f);
    ((f === "background-image" || f === "content") &&
      h.includes("url(") &&
      !h.includes("data:") &&
      (h = "none"),
      (n[f] = h));
  }
  let i = [
    "text-decoration-line",
    "text-decoration-color",
    "text-decoration-style",
    "text-decoration-thickness",
    "text-underline-offset",
    "text-decoration-skip-ink",
  ];
  for (let d of i)
    if (!n[d])
      try {
        let f = e.getPropertyValue(d);
        f && (n[d] = f);
      } catch {}
  let a = [
    "-webkit-text-stroke",
    "-webkit-text-stroke-width",
    "-webkit-text-stroke-color",
    "paint-order",
  ];
  for (let d of a)
    if (!n[d])
      try {
        let f = e.getPropertyValue(d);
        f && (n[d] = f);
      } catch {}
  if (t.embedFonts) {
    let d = [
      "font-feature-settings",
      "font-variation-settings",
      "font-kerning",
      "font-variant",
      "font-variant-ligatures",
      "font-optical-sizing",
    ];
    for (let f of d)
      if (!n[f])
        try {
          let h = e.getPropertyValue(f);
          h && (n[f] = h);
        } catch {}
  }
  r === "hidden" && (n.opacity = "0");
  try {
    (n["content-visibility"] || e.getPropertyValue("content-visibility")) ===
      "hidden" && (n.visibility = "hidden");
  } catch {}
  let l = parseFloat(e.getPropertyValue("border-top-width") || 0) || 0,
    s = parseFloat(e.getPropertyValue("border-right-width") || 0) || 0,
    c = parseFloat(e.getPropertyValue("border-bottom-width") || 0) || 0,
    u = parseFloat(e.getPropertyValue("border-left-width") || 0) || 0;
  if (l === 0 && s === 0 && c === 0 && u === 0) {
    let d = (e.getPropertyValue("border-image-source") || "").trim(),
      f = d && d !== "none",
      h = [
        "border",
        "border-top",
        "border-right",
        "border-bottom",
        "border-left",
        "border-width",
        "border-style",
        "border-color",
        "border-top-width",
        "border-top-style",
        "border-top-color",
        "border-right-width",
        "border-right-style",
        "border-right-color",
        "border-bottom-width",
        "border-bottom-style",
        "border-bottom-color",
        "border-left-width",
        "border-left-style",
        "border-left-color",
        "border-block",
        "border-block-width",
        "border-block-style",
        "border-block-color",
        "border-inline",
        "border-inline-width",
        "border-inline-style",
        "border-inline-color",
      ];
    for (let g of h) delete n[g];
    f || (n.border = "none");
  }
  return n;
}
function Wu(e) {
  let t = Va.get(e);
  return (
    t ||
    ((t = Object.entries(e)
      .sort((n, r) => (n[0] < r[0] ? -1 : n[0] > r[0] ? 1 : 0))
      .map(([n, r]) => `${n}:${r}`)
      .join(";")),
    Va.set(e, t),
    t)
  );
}
function Bu(e, t = null, n = {}) {
  let r = qa.get(e);
  if (r && r.epoch === Hr) return r.snapshot;
  let o = t || getComputedStyle(e),
    i = Hu(o, n);
  return (Yu(e, o, i), qa.set(e, { epoch: Hr, snapshot: i }), i);
}
function qu(e, t) {
  return e && e.session && e.persist
    ? e
    : e && (e.styleMap || e.styleCache || e.nodeMap)
      ? {
          session: e,
          persist: {
            snapshotKeyCache: Tt,
            defaultStyle: C.defaultStyle,
            baseStyle: C.baseStyle,
            image: C.image,
            resource: C.resource,
            background: C.background,
            font: C.font,
          },
          options: t || {},
        }
      : {
          session: C.session,
          persist: {
            snapshotKeyCache: Tt,
            defaultStyle: C.defaultStyle,
            baseStyle: C.baseStyle,
            image: C.image,
            resource: C.resource,
            background: C.background,
            font: C.font,
          },
          options: e || t || {},
        };
}
function Uu(e, t, n) {
  if (!(!e.style || e.style.length === 0))
    for (let r = 0; r < e.style.length; r++) {
      let o = e.style[r],
        i = n.getPropertyValue(o);
      i && t.style.setProperty(o, i);
    }
}
async function Ne(e, t, n, r) {
  if (e.tagName === "STYLE") return;
  let o = qu(n, r),
    i = (o.options && o.options.cache) || "auto";
  (i !== "disabled" && Du(document.documentElement),
    i === "disabled" &&
      !o.session.__bumpedForDisabled &&
      (Lt(), Tt.clear(), (o.session.__bumpedForDisabled = !0)));
  let { session: a, persist: l } = o;
  if (!a.styleCache.has(e)) {
    let f = null;
    try {
      f = getComputedStyle(e);
    } catch {}
    a.styleCache.set(e, f || getComputedStyle(document.documentElement));
  }
  let s = a.styleCache.get(e);
  e.getAttribute?.("style") && Uu(e, t, s);
  let c = Bu(e, s, o.options),
    u = Wu(c),
    d = l.snapshotKeyCache.get(u);
  if (!d) {
    let f = e.tagName?.toLowerCase() || "div";
    ((d = Fr(c, f)), l.snapshotKeyCache.set(u, d));
  }
  a.styleMap.set(t, d);
}
function Vu(e) {
  return (
    e instanceof HTMLImageElement ||
    e instanceof HTMLCanvasElement ||
    e instanceof HTMLVideoElement ||
    e instanceof HTMLIFrameElement ||
    e instanceof SVGElement ||
    e instanceof HTMLObjectElement ||
    e instanceof HTMLEmbedElement
  );
}
function Gu(e) {
  return (e.backgroundImage && e.backgroundImage !== "none") ||
    (e.backgroundColor &&
      e.backgroundColor !== "rgba(0, 0, 0, 0)" &&
      e.backgroundColor !== "transparent") ||
    (parseFloat(e.borderTopWidth) || 0) > 0 ||
    (parseFloat(e.borderBottomWidth) || 0) > 0 ||
    (parseFloat(e.paddingTop) || 0) > 0 ||
    (parseFloat(e.paddingBottom) || 0) > 0
    ? !0
    : (e.overflowBlock || e.overflowY || "visible") !== "visible";
}
function ju(e) {
  let t = e.parentElement;
  if (!t) return !1;
  let n = getComputedStyle(t).display || "";
  return n.includes("flex") || n.includes("grid");
}
function Xu(e, t) {
  if (e.textContent && /\S/.test(e.textContent)) return !0;
  let n = e.firstElementChild,
    r = e.lastElementChild;
  if ((n && n.tagName === "BR") || (r && r.tagName === "BR")) return !0;
  let o = e.scrollHeight;
  if (o === 0) return !1;
  let i = parseFloat(t.paddingTop) || 0,
    a = parseFloat(t.paddingBottom) || 0;
  return o > i + a;
}
function Yu(e, t, n) {
  if (e instanceof HTMLElement && e.style && e.style.height) return;
  let r = e.tagName && e.tagName.toLowerCase();
  if (
    !r ||
    ![
      "div",
      "section",
      "article",
      "main",
      "aside",
      "header",
      "footer",
      "nav",
    ].includes(r)
  )
    return;
  let o = parseFloat(t.height);
  if (
    (Number.isFinite(o) &&
      e.scrollHeight > 0 &&
      Math.abs(o - e.scrollHeight) > 2) ||
    (t.aspectRatio && t.aspectRatio !== "none" && t.aspectRatio !== "auto")
  )
    return;
  let i = t.display || "";
  if (i.includes("flex") || i.includes("grid") || Vu(e)) return;
  let a = t.position;
  if (
    a === "absolute" ||
    a === "fixed" ||
    a === "sticky" ||
    t.transform !== "none" ||
    Gu(t) ||
    ju(e)
  )
    return;
  let l = t.overflowX || t.overflow || "visible",
    s = t.overflowY || t.overflow || "visible";
  if (l !== "visible" || s !== "visible") return;
  let c = t.clip;
  (c && c !== "auto" && c !== "rect(auto, auto, auto, auto)") ||
    t.visibility === "hidden" ||
    t.opacity === "0" ||
    (Xu(e, t) && (delete n.height, delete n["block-size"]));
}
function Zu(e, t) {
  let n = t + "::" + e.toLowerCase(),
    r = Ga.get(n);
  if (r) return r;
  let o = document,
    i =
      t === "http://www.w3.org/2000/svg"
        ? o.createElementNS(t, e)
        : o.createElement(e),
    a = o.createElement("div");
  ((a.style.cssText =
    "position:absolute;left:-99999px;top:-99999px;contain:strict;display:block;"),
    a.appendChild(i),
    o.documentElement.appendChild(a));
  let l = getComputedStyle(i),
    s = {};
  for (let c of xl) s[c] = l.getPropertyValue(c) || "";
  return (a.remove(), Ga.set(n, s), s);
}
function Ku(e, t) {
  if (!(e instanceof Element) || !(t instanceof Element)) return;
  let n = e.getAttribute?.("style"),
    r = !!(n && n.includes("var("));
  if (!r && e.attributes?.length) {
    let i = e.attributes;
    for (let a = 0; a < i.length; a++) {
      let l = i[a];
      if (l && typeof l.value == "string" && l.value.includes("var(")) {
        r = !0;
        break;
      }
    }
  }
  let o = null;
  if (r)
    try {
      o = getComputedStyle(e);
    } catch {}
  if (r) {
    let i = e.style;
    if (i && i.length) {
      let a = new Set();
      for (let l = 0; l < i.length; l++) {
        let s = i[l];
        if (a.has(s)) continue;
        a.add(s);
        let c = i.getPropertyValue(s);
        if (!c || !c.includes("var(")) continue;
        let u = o && o.getPropertyValue(s);
        if (u)
          try {
            t.style.setProperty(s, u.trim(), i.getPropertyPriority(s));
          } catch {}
      }
    }
  }
  if (r && e.attributes?.length) {
    let i = e.attributes;
    for (let a = 0; a < i.length; a++) {
      let l = i[a];
      if (!l || typeof l.value != "string" || !l.value.includes("var("))
        continue;
      let s = l.name,
        c = o && o.getPropertyValue(s);
      if (c)
        try {
          t.style.setProperty(s, c.trim());
        } catch {}
    }
  }
  if (!r) {
    if (!o)
      try {
        o = getComputedStyle(e);
      } catch {
        o = null;
      }
    if (!o) return;
    let i = e.namespaceURI || "html",
      a = Zu(e.tagName, i);
    for (let l of xl) {
      let s = o.getPropertyValue(l) || "",
        c = a[l] || "";
      if (s && s !== c)
        try {
          t.style.setProperty(l, s.trim());
        } catch {}
    }
  }
}
function Ir(e, t, n) {
  return Promise.all(
    e.map(
      (r) =>
        new Promise((o) => {
          function i() {
            rt(
              (a) => {
                !(a && typeof a.timeRemaining == "function") ||
                a.timeRemaining() > 0
                  ? t(r, o)
                  : i();
              },
              { fast: n },
            );
          }
          i();
        }),
    ),
  );
}
function Qu(e) {
  return (
    (e = e.trim()),
    !e || /:not\(\s*\[data-sd-slotted\]\s*\)\s*$/.test(e)
      ? e
      : `${e}:not([data-sd-slotted])`
  );
}
function Ju(e, t, n = !0) {
  return e
    .split(",")
    .map((r) => r.trim())
    .filter(Boolean)
    .map((r) => {
      if (r.startsWith(":where(") || r.startsWith("@")) return r;
      let o = n ? Qu(r) : r;
      return `:where(${t} ${o})`;
    })
    .join(", ");
}
function ed(e, t) {
  return e
    ? ((e = e.replace(
        /:host\(([^)]+)\)/g,
        (n, r) => `:where(${t}:is(${r.trim()}))`,
      )),
      (e = e.replace(/:host\b/g, `:where(${t})`)),
      (e = e.replace(
        /:host-context\(([^)]+)\)/g,
        (n, r) => `:where(:where(${r.trim()}) ${t})`,
      )),
      (e = e.replace(
        /::slotted\(([^)]+)\)/g,
        (n, r) => `:where(${t} ${r.trim()})`,
      )),
      (e = e.replace(/(^|})(\s*)([^@}{]+){/g, (n, r, o, i) => {
        let a = Ju(i, t, !0);
        return `${r}${o}${a}{`;
      })),
      e)
    : "";
}
function td(e) {
  return (
    (e.shadowScopeSeq = (e.shadowScopeSeq || 0) + 1),
    `s${e.shadowScopeSeq}`
  );
}
function nd(e) {
  let t = "";
  try {
    e.querySelectorAll("style").forEach((r) => {
      t +=
        (r.textContent || "") +
        `
`;
    });
    let n = e.adoptedStyleSheets || [];
    for (let r of n)
      try {
        if (r && r.cssRules)
          for (let o of r.cssRules)
            t +=
              o.cssText +
              `
`;
      } catch {}
  } catch {}
  return t;
}
function rd(e, t, n) {
  if (!t) return;
  let r = document.createElement("style");
  (r.setAttribute("data-sd", n),
    (r.textContent = t),
    e.insertBefore(r, e.firstChild || null));
}
function od(e, t) {
  try {
    let n = e.currentSrc || e.src || "";
    if (!n) return;
    (t.setAttribute("src", n),
      t.removeAttribute("srcset"),
      t.removeAttribute("sizes"),
      (t.loading = "eager"),
      (t.decoding = "sync"));
  } catch {}
}
function id(e) {
  let t = new Set();
  if (!e) return t;
  let n = /var\(\s*(--[A-Za-z0-9_-]+)\b/g,
    r;
  for (; (r = n.exec(e));) t.add(r[1]);
  return t;
}
function ad(e, t) {
  try {
    let n = getComputedStyle(e).getPropertyValue(t).trim();
    if (n) return n;
  } catch {}
  try {
    let n = getComputedStyle(document.documentElement)
      .getPropertyValue(t)
      .trim();
    if (n) return n;
  } catch {}
  return "";
}
function ld(e, t, n) {
  let r = [];
  for (let o of t) {
    let i = ad(e, o);
    i && r.push(`${o}: ${i};`);
  }
  return r.length
    ? `${n}{${r.join("")}}
`
    : "";
}
function sd(e) {
  e &&
    (e.nodeType === Node.ELEMENT_NODE && e.setAttribute("data-sd-slotted", ""),
    e.querySelectorAll &&
      e
        .querySelectorAll("*")
        .forEach((t) => t.setAttribute("data-sd-slotted", "")));
}
async function cd(e, t = 3) {
  let n = () => {
      try {
        return e.contentDocument || e.contentWindow?.document || null;
      } catch {
        return null;
      }
    },
    r = n(),
    o = 0;
  for (; o < t && (!r || (!r.body && !r.documentElement));)
    (await new Promise((i) => setTimeout(i, 0)), (r = n()), o++);
  return r && (r.body || r.documentElement) ? r : null;
}
function ud(e) {
  let t = e.getBoundingClientRect(),
    n = 0,
    r = 0,
    o = 0,
    i = 0;
  try {
    let s = getComputedStyle(e);
    ((n = parseFloat(s.borderLeftWidth) || 0),
      (r = parseFloat(s.borderRightWidth) || 0),
      (o = parseFloat(s.borderTopWidth) || 0),
      (i = parseFloat(s.borderBottomWidth) || 0));
  } catch {}
  let a = Math.max(0, Math.round(t.width - (n + r))),
    l = Math.max(0, Math.round(t.height - (o + i)));
  return { contentWidth: a, contentHeight: l, rect: t };
}
function se(e) {
  let t = 0,
    n = 0;
  if (
    (e.offsetWidth > 0 && (t = e.offsetWidth),
    e.offsetHeight > 0 && (n = e.offsetHeight),
    t === 0 || n === 0)
  )
    try {
      let r = getComputedStyle(e);
      if (t === 0) {
        let o = parseFloat(r.width);
        !isNaN(o) && o > 0 && (t = o);
      }
      if (n === 0) {
        let o = parseFloat(r.height);
        !isNaN(o) && o > 0 && (n = o);
      }
    } catch {}
  if (t === 0 || n === 0)
    try {
      if (t === 0) {
        let r = parseFloat(e.getAttribute("width"));
        !isNaN(r) && r > 0 && (t = r);
      }
      if (n === 0) {
        let r = parseFloat(e.getAttribute("height"));
        !isNaN(r) && r > 0 && (n = r);
      }
    } catch {}
  if ((t === 0 || n === 0) && (e.naturalWidth || e.naturalHeight))
    try {
      (t === 0 && e.naturalWidth > 0 && (t = e.naturalWidth),
        n === 0 && e.naturalHeight > 0 && (n = e.naturalHeight));
    } catch {}
  return { width: t, height: n };
}
function dd(e, t, n) {
  let r = e.createElement("style");
  return (
    r.setAttribute("data-sd-iframe-pin", ""),
    (r.textContent = `html, body {margin: 0 !important;padding: 0 !important;width: ${t}px !important;height: ${n}px !important;min-width: ${t}px !important;min-height: ${n}px !important;box-sizing: border-box !important;overflow: hidden !important;background-clip: border-box !important;}`),
    (e.head || e.documentElement).appendChild(r),
    () => {
      try {
        r.remove();
      } catch {}
    }
  );
}
async function fd(e, t, n) {
  let r = await cd(e, 3);
  if (!r) throw new Error("iframe document not accessible/ready");
  let { contentWidth: o, contentHeight: i, rect: a } = ud(e),
    l = n?.snap;
  if (
    (!l && typeof window < "u" && window.snapdom && (l = window.snapdom),
    !l || typeof l.toPng != "function")
  )
    throw new Error(
      "[snapdom] iframe capture requires snapdom.toPng. Use snapdom(el) or pass options.snap. With ESM, assign window.snapdom = snapdom after import if using iframes.",
    );
  let s = { ...n, scale: 1 },
    c = dd(r, o, i),
    u;
  try {
    u = await l.toPng(r.documentElement, s);
  } finally {
    c();
  }
  ((u.style.display = "block"),
    (u.style.width = `${o}px`),
    (u.style.height = `${i}px`));
  let d = document.createElement("div");
  return (
    t.nodeMap.set(d, e),
    Ne(e, d, t, n),
    (d.style.overflow = "hidden"),
    (d.style.display = "block"),
    d.style.width || (d.style.width = `${Math.round(a.width)}px`),
    d.style.height || (d.style.height = `${Math.round(a.height)}px`),
    d.appendChild(u),
    d
  );
}
function hd(e) {
  let { width: t, height: n } = se(e),
    r = e.getBoundingClientRect(),
    o;
  try {
    o = window.getComputedStyle(e);
  } catch {}
  let i = o ? parseFloat(o.width) : NaN,
    a = o ? parseFloat(o.height) : NaN,
    l = Math.round(t || r.width || 0),
    s = Math.round(n || r.height || 0),
    c = Number.isFinite(i) && i > 0 ? Math.round(i) : Math.max(12, l || 16),
    u = Number.isFinite(a) && a > 0 ? Math.round(a) : Math.max(12, s || 16),
    d = (e.type || "text").toLowerCase() === "checkbox",
    f = !!e.checked,
    h = !!e.indeterminate,
    g = Math.max(Math.min(c, u), 12),
    p = "middle";
  try {
    o && o.verticalAlign && (p = o.verticalAlign);
  } catch {}
  let m = document.createElement("div");
  (m.setAttribute("data-snapdom-input-replacement", e.type || "checkbox"),
    (m.style.cssText = `display:inline-block;width:${g}px;height:${g}px;vertical-align:${p};flex-shrink:0;line-height:0;`));
  let y = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  (y.setAttribute("width", String(g)),
    y.setAttribute("height", String(g)),
    y.setAttribute("viewBox", `0 0 ${g} ${g}`),
    m.appendChild(y));
  function b() {
    let v = "#0a6ed1";
    try {
      o && (v = o.accentColor || o.color || v);
    } catch {}
    let w = 2,
      x = w / 2,
      A = g - w;
    if (((y.innerHTML = ""), d)) {
      let S = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      if (
        (S.setAttribute("x", String(x)),
        S.setAttribute("y", String(x)),
        S.setAttribute("width", String(A)),
        S.setAttribute("height", String(A)),
        S.setAttribute("rx", "2"),
        S.setAttribute("ry", "2"),
        S.setAttribute("fill", f ? v : "none"),
        S.setAttribute("stroke", v),
        S.setAttribute("stroke-width", String(w)),
        y.appendChild(S),
        f)
      ) {
        let E = document.createElementNS("http://www.w3.org/2000/svg", "path");
        (E.setAttribute(
          "d",
          `M ${x + 2} ${g / 2} L ${g / 2 - 1} ${g - x - 2} L ${g - x - 2} ${x + 2}`,
        ),
          E.setAttribute("stroke", "white"),
          E.setAttribute("stroke-width", String(Math.max(1.5, w))),
          E.setAttribute("fill", "none"),
          E.setAttribute("stroke-linecap", "round"),
          E.setAttribute("stroke-linejoin", "round"),
          y.appendChild(E));
      } else if (h) {
        let E = document.createElementNS("http://www.w3.org/2000/svg", "rect"),
          k = Math.max(6, A - 4);
        (E.setAttribute("x", String((g - k) / 2)),
          E.setAttribute("y", String((g - w) / 2)),
          E.setAttribute("width", String(k)),
          E.setAttribute("height", String(w)),
          E.setAttribute("fill", v),
          E.setAttribute("rx", "1"),
          y.appendChild(E));
      }
    } else {
      let S = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      if (
        (S.setAttribute("cx", String(g / 2)),
        S.setAttribute("cy", String(g / 2)),
        S.setAttribute("r", String((g - w) / 2)),
        S.setAttribute("fill", f ? v : "none"),
        S.setAttribute("stroke", v),
        S.setAttribute("stroke-width", String(w)),
        y.appendChild(S),
        f)
      ) {
        let E = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "circle",
          ),
          k = Math.max(2, (g - w * 2) * 0.35);
        (E.setAttribute("cx", String(g / 2)),
          E.setAttribute("cy", String(g / 2)),
          E.setAttribute("r", String(k)),
          E.setAttribute("fill", "white"),
          y.appendChild(E));
      }
    }
    (m.style.setProperty("width", `${g}px`, "important"),
      m.style.setProperty("height", `${g}px`, "important"),
      m.style.setProperty("min-width", `${g}px`, "important"),
      m.style.setProperty("min-height", `${g}px`, "important"));
  }
  return (b(), { el: m, applyVisual: b });
}
async function kt(e) {
  if (C.resource?.has(e)) return C.resource.get(e);
  if (_t.has(e)) return _t.get(e);
  let t = (async () => {
    let n = await re(e, { as: "dataURL", silent: !0 });
    if (!n.ok || typeof n.data != "string")
      throw new Error(`[snapDOM] Failed to read blob URL: ${e}`);
    return (C.resource?.set(e, n.data), n.data);
  })();
  _t.set(e, t);
  try {
    let n = await t;
    return (_t.set(e, n), n);
  } catch (n) {
    throw (_t.delete(e), n);
  }
}
async function ja(e) {
  if (!e || e.indexOf("blob:") === -1) return e;
  let t = Array.from(new Set(e.match(md) || []));
  if (t.length === 0) return e;
  let n = e;
  for (let r of t)
    try {
      let o = await kt(r);
      n = n.split(r).join(o);
    } catch {}
  return n;
}
function pn(e) {
  return typeof e == "string" && e.startsWith("blob:");
}
function pd(e) {
  return (e || "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => {
      let n = t.match(/^(\S+)(\s+.+)?$/);
      return n ? { url: n[1], desc: n[2] || "" } : null;
    })
    .filter(Boolean);
}
function gd(e) {
  return e
    .map((t) => (t.desc ? `${t.url} ${t.desc.trim()}` : t.url))
    .join(", ");
}
async function yd(e, t = null) {
  if (!e) return;
  let n = t,
    r = e.querySelectorAll ? e.querySelectorAll("img") : [];
  for (let s of r)
    try {
      let c = s.getAttribute("src") || s.currentSrc || "";
      if (pn(c)) {
        let d = await kt(c);
        s.setAttribute("src", d);
      }
      let u = s.getAttribute("srcset");
      if (u && u.includes("blob:")) {
        let d = pd(u),
          f = !1;
        for (let h of d)
          if (pn(h.url))
            try {
              ((h.url = await kt(h.url)), (f = !0));
            } catch (g) {
              O(n, "blobUrlToDataUrl for srcset item failed", g);
            }
        f && s.setAttribute("srcset", gd(d));
      }
    } catch (c) {
      O(n, "resolveBlobUrls for img failed", c);
    }
  let o = e.querySelectorAll ? e.querySelectorAll("image") : [];
  for (let s of o)
    try {
      let c = "http://www.w3.org/1999/xlink",
        u = s.getAttribute("href") || s.getAttributeNS?.(c, "href");
      if (pn(u)) {
        let d = await kt(u);
        (s.setAttribute("href", d), s.removeAttributeNS?.(c, "href"));
      }
    } catch (c) {
      O(n, "resolveBlobUrls for SVG image href failed", c);
    }
  let i = e.querySelectorAll ? e.querySelectorAll("[style*='blob:']") : [];
  for (let s of i)
    try {
      let c = s.getAttribute("style");
      if (c && c.includes("blob:")) {
        let u = await ja(c);
        s.setAttribute("style", u);
      }
    } catch (c) {
      O(n, "replaceBlobUrls in inline style failed", c);
    }
  let a = e.querySelectorAll ? e.querySelectorAll("style") : [];
  for (let s of a)
    try {
      let c = s.textContent || "";
      c.includes("blob:") && (s.textContent = await ja(c));
    } catch (c) {
      O(n, "replaceBlobUrls in style tag failed", c);
    }
  let l = ["poster"];
  for (let s of l) {
    let c = e.querySelectorAll ? e.querySelectorAll(`[${s}^='blob:']`) : [];
    for (let u of c)
      try {
        let d = u.getAttribute(s);
        pn(d) && u.setAttribute(s, await kt(d));
      } catch (d) {
        O(n, `resolveBlobUrls for ${s} failed`, d);
      }
  }
}
async function bn(e, t, n) {
  if (!e) throw new Error("Invalid node");
  let r = new Set(),
    o = null,
    i = null;
  if (e.nodeType === Node.ELEMENT_NODE) {
    let u = (e.localName || e.tagName || "").toLowerCase();
    if (
      e.id === "snapdom-sandbox" ||
      e.hasAttribute("data-snapdom-sandbox") ||
      cl.has(u)
    )
      return null;
    if (u === "foreignobject" && e.parentElement?.closest?.("foreignObject"))
      return (
        O(
          t,
          "Nested <foreignObject> skipped (SVG spec limitation \u2014 not rendered by browsers)",
        ),
        null
      );
  }
  if (e.nodeType === Node.TEXT_NODE || e.nodeType !== Node.ELEMENT_NODE)
    return e.cloneNode(!0);
  if (e.getAttribute("data-capture") === "exclude") {
    if (n.excludeMode === "hide") {
      let u = document.createElement("div"),
        { width: d, height: f } = se(e),
        h = d || e.getBoundingClientRect().width || 0,
        g = f || e.getBoundingClientRect().height || 0;
      return (
        (u.style.cssText = `display:inline-block;width:${h}px;height:${g}px;visibility:hidden;`),
        u
      );
    } else if (n.excludeMode === "remove") return null;
  }
  if (n.exclude && Array.isArray(n.exclude))
    for (let u of n.exclude)
      try {
        if (e.matches?.(u)) {
          if (n.excludeMode === "hide") {
            let d = document.createElement("div"),
              { width: f, height: h } = se(e),
              g = f || e.getBoundingClientRect().width || 0,
              p = h || e.getBoundingClientRect().height || 0;
            return (
              (d.style.cssText = `display:inline-block;width:${g}px;height:${p}px;visibility:hidden;`),
              d
            );
          } else if (n.excludeMode === "remove") return null;
        }
      } catch (d) {
        console.warn(`Invalid selector in exclude option: ${u}`, d);
      }
  if (typeof n.filter == "function")
    try {
      if (!n.filter(e)) {
        if (n.filterMode === "hide") {
          let u = document.createElement("div"),
            { width: d, height: f } = se(e),
            h = d || e.getBoundingClientRect().width || 0,
            g = f || e.getBoundingClientRect().height || 0;
          return (
            (u.style.cssText = `display:inline-block;width:${h}px;height:${g}px;visibility:hidden;`),
            u
          );
        } else if (n.filterMode === "remove") return null;
      }
    } catch (u) {
      console.warn("Error in filter function:", u);
    }
  if (e.tagName === "IFRAME") {
    let u = !1;
    try {
      u = !!(e.contentDocument || e.contentWindow?.document);
    } catch (d) {
      O(t, "iframe same-origin probe failed", d);
    }
    if (u)
      try {
        return await fd(e, t, n);
      } catch (d) {
        console.warn("[SnapDOM] iframe rasterization failed, fallback:", d);
      }
    if (
      (u ||
        console.warn(
          "[snapdom] cross-origin <iframe> skipped (cannot access content). Use options.placeholders to show a placeholder instead.",
          e,
        ),
      n.placeholders)
    ) {
      let { width: d, height: f } = se(e),
        h = document.createElement("div");
      return (
        (h.style.cssText = `width:${d}px;height:${f}px;background-image:repeating-linear-gradient(45deg,#ddd,#ddd 5px,#f9f9f9 5px,#f9f9f9 10px);display:flex;align-items:center;justify-content:center;font-size:12px;color:#555;border:1px solid #aaa;`),
        Ne(e, h, t, n),
        h
      );
    } else {
      let { width: d, height: f } = se(e),
        h = document.createElement("div");
      return (
        (h.style.cssText = `display:inline-block;width:${d}px;height:${f}px;visibility:hidden;`),
        Ne(e, h, t, n),
        h
      );
    }
  }
  if (e.getAttribute("data-capture") === "placeholder") {
    let u = e.cloneNode(!1);
    (t.nodeMap.set(u, e), Ne(e, u, t, n));
    let d = document.createElement("div");
    return (
      (d.textContent = e.getAttribute("data-placeholder-text") || ""),
      (d.style.cssText =
        "color:#666;font-size:12px;text-align:center;line-height:1.4;padding:0.5em;box-sizing:border-box;"),
      u.appendChild(d),
      u
    );
  }
  if (e.tagName === "CANVAS") {
    let u = "";
    try {
      let g = e.getContext("2d", { willReadFrequently: !0 });
      try {
        g && g.getImageData(0, 0, 1, 1);
      } catch {}
      if (
        (await new Promise((p) => requestAnimationFrame(p)),
        (u = e.toDataURL("image/png")),
        !u || u === "data:,")
      ) {
        try {
          g && g.getImageData(0, 0, 1, 1);
        } catch {}
        if (
          (await new Promise((p) => requestAnimationFrame(p)),
          (u = e.toDataURL("image/png")),
          !u || u === "data:,")
        ) {
          let p = document.createElement("canvas");
          ((p.width = e.width), (p.height = e.height));
          let m = p.getContext("2d");
          m && (m.drawImage(e, 0, 0), (u = p.toDataURL("image/png")));
        }
      }
    } catch (g) {
      O(t, "Canvas toDataURL failed, using empty/fallback", g);
    }
    let d = document.createElement("img");
    try {
      ((d.decoding = "sync"), (d.loading = "eager"));
    } catch (g) {
      O(t, "img decoding/loading hints failed", g);
    }
    (u && (d.src = u), (d.width = e.width), (d.height = e.height));
    let { width: f, height: h } = se(e);
    return (
      f > 0 && (d.style.width = `${f}px`),
      h > 0 && (d.style.height = `${h}px`),
      t.nodeMap.set(d, e),
      Ne(e, d, t, n),
      d
    );
  }
  if (e.tagName === "VIDEO") {
    let u = "";
    try {
      let g = document.createElement("canvas");
      ((g.width = e.videoWidth || e.offsetWidth || 320),
        (g.height = e.videoHeight || e.offsetHeight || 240));
      let p = g.getContext("2d");
      p &&
        (p.drawImage(e, 0, 0, g.width, g.height),
        (u = g.toDataURL("image/png")),
        (!u || u === "data:,") && (u = ""));
    } catch (g) {
      O(t, "Video frame capture failed, using poster fallback", g);
    }
    let d = document.createElement("img");
    try {
      ((d.decoding = "sync"), (d.loading = "eager"));
    } catch {}
    (u ? (d.src = u) : e.poster && (d.src = e.poster),
      (d.width = e.videoWidth || e.offsetWidth || 0),
      (d.height = e.videoHeight || e.offsetHeight || 0));
    let { width: f, height: h } = se(e);
    return (
      f > 0 && (d.style.width = `${f}px`),
      h > 0 && (d.style.height = `${h}px`),
      (d.style.objectFit = "contain"),
      t.nodeMap.set(d, e),
      Ne(e, d, t, n),
      d
    );
  }
  let a;
  try {
    if (((a = e.cloneNode(!1)), a.attributes?.length))
      try {
        for (let u of a.attributes)
          /[\x00-\x08\x0B\x0C\x0E-\x1F\uFFFE\uFFFF]/.test(u.value) &&
            a.setAttribute(
              u.name,
              u.value.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\uFFFE\uFFFF]/g, ""),
            );
      } catch {}
    if ((Ku(e, a), t.nodeMap.set(a, e), e.tagName === "IMG")) {
      od(e, a);
      try {
        let { width: u, height: d } = se(e),
          f = Math.round(u || 0),
          h = Math.round(d || 0);
        (f && (a.dataset.snapdomWidth = String(f)),
          h && (a.dataset.snapdomHeight = String(h)));
      } catch (u) {
        O(t, "getUnscaledDimensions for IMG failed", u);
      }
      try {
        let u = e.getAttribute("style") || "",
          d = window.getComputedStyle(e),
          f = (v) => {
            let w = u.match(new RegExp(`${v}\\s*:\\s*([^;]+)`, "i")),
              x = w ? w[1].trim() : d.getPropertyValue(v);
            return /%|auto/i.test(String(x || ""));
          },
          h = parseInt(a.dataset.snapdomWidth || "0", 10),
          g = parseInt(a.dataset.snapdomHeight || "0", 10),
          p = f("width") || !h,
          m = f("height") || !g;
        (p && h && (a.style.width = `${h}px`),
          m && g && (a.style.height = `${g}px`));
        let y = d.getPropertyValue("object-fit"),
          b = d.getPropertyValue("object-position");
        y && y !== "fill"
          ? ((a.style.objectFit = y), b && (a.style.objectPosition = b))
          : (h && (a.style.minWidth = `${h}px`),
            g && (a.style.minHeight = `${g}px`));
      } catch (u) {
        O(t, "IMG dimension freeze failed", u);
      }
    }
  } catch (u) {
    throw (console.error("[Snapdom] Failed to clone node:", e, u), u);
  }
  let l = null;
  if (e instanceof HTMLTextAreaElement) {
    let { width: u, height: d } = se(e),
      f = u || e.getBoundingClientRect().width || 0,
      h = d || e.getBoundingClientRect().height || 0;
    (f && (a.style.width = `${f}px`), h && (a.style.height = `${h}px`));
  }
  if (e instanceof HTMLInputElement) {
    let u = (e.type || "text").toLowerCase();
    if ((u === "checkbox" || u === "radio") && Mu()) {
      let { el: d, applyVisual: f } = hd(e);
      (t.nodeMap.set(d, e), (l = f), (a = d));
    } else
      ((a.value = e.value),
        a.setAttribute("value", e.value),
        e.checked !== void 0 &&
          ((a.checked = e.checked),
          e.checked && a.setAttribute("checked", ""),
          e.indeterminate && (a.indeterminate = e.indeterminate)));
  }
  if (
    (e instanceof HTMLInputElement || e instanceof HTMLTextAreaElement) &&
    !e.value &&
    e.placeholder
  )
    try {
      let u = window.getComputedStyle(e, "::placeholder"),
        d = u && u.color;
      if (d && d !== "rgba(0, 0, 0, 0)") {
        let f = "snapdom-ph-" + ((Math.random() * 1e6) | 0);
        a.classList.add(f);
        let h = document.createElement("style");
        ((h.textContent = `.${f}::placeholder{color:${d}!important;opacity:${u.opacity || "1"}!important;}`),
          a.prepend(h));
      }
    } catch {}
  if (
    (e instanceof HTMLSelectElement && (o = e.value),
    e instanceof HTMLTextAreaElement && (i = e.value),
    e instanceof HTMLInputElement ||
      e instanceof HTMLTextAreaElement ||
      e instanceof HTMLSelectElement)
  ) {
    (e.disabled && a.setAttribute("disabled", ""),
      e.required && a.setAttribute("required", ""),
      e.readOnly && a.setAttribute("readonly", ""));
    let u = e;
    (u.min !== void 0 && u.min !== "" && a.setAttribute("min", u.min),
      u.max !== void 0 && u.max !== "" && a.setAttribute("max", u.max),
      u.pattern !== void 0 &&
        u.pattern !== "" &&
        a.setAttribute("pattern", u.pattern));
    let d = e.getAttribute("aria-invalid");
    d !== null && a.setAttribute("aria-invalid", d);
  }
  if ((Ne(e, a, t, n), l && l(), e instanceof SVGElement)) {
    let u = [
      "fill",
      "stroke",
      "stroke-width",
      "stroke-dasharray",
      "stroke-dashoffset",
      "stroke-linecap",
      "stroke-linejoin",
      "stroke-miterlimit",
      "opacity",
      "fill-opacity",
      "stroke-opacity",
      "fill-rule",
      "clip-rule",
      "marker",
      "marker-start",
      "marker-mid",
      "marker-end",
      "visibility",
      "display",
    ];
    try {
      let d = window.getComputedStyle(e);
      for (let f of u) {
        let h = d.getPropertyValue(f);
        h && a.style.setProperty(f, h);
      }
    } catch {}
  }
  if (e.shadowRoot) {
    let u = function (v, w) {
      if (v.nodeType === Node.ELEMENT_NODE && v.tagName === "STYLE")
        return w(null);
      bn(v, t, n)
        .then((x) => {
          w(x || null);
        })
        .catch(() => {
          w(null);
        });
    };
    try {
      let v = e.shadowRoot.querySelectorAll("slot");
      for (let w of v) {
        let x = [];
        try {
          x = w.assignedNodes?.({ flatten: !0 }) || w.assignedNodes?.() || [];
        } catch {
          x = w.assignedNodes?.() || [];
        }
        for (let A of x) r.add(A);
      }
    } catch {}
    let d = td(t),
      f = `[data-sd="${d}"]`;
    try {
      a.setAttribute("data-sd", d);
    } catch {}
    let h = nd(e.shadowRoot),
      g = ed(h, f),
      p = id(h),
      m = ld(e, p, f);
    rd(a, m + g, d);
    let y = document.createDocumentFragment(),
      b = await Ir(Array.from(e.shadowRoot.childNodes), u, n.fast);
    (y.append(...b.filter((v) => !!v)), a.appendChild(y));
  }
  if (e.tagName === "SLOT") {
    let u = function (p, m) {
        bn(p, t, n)
          .then((y) => {
            (y && sd(y), m(y || null));
          })
          .catch(() => {
            m(null);
          });
      },
      d = e.assignedNodes?.({ flatten: !0 }) || [],
      f = d.length > 0 ? d : Array.from(e.childNodes),
      h = document.createDocumentFragment(),
      g = await Ir(Array.from(f), u, n.fast);
    return (h.append(...g.filter((p) => !!p)), h);
  }
  function s(u, d) {
    if (r.has(u)) return d(null);
    bn(u, t, n)
      .then((f) => {
        d(f || null);
      })
      .catch(() => {
        d(null);
      });
  }
  let c = await Ir(Array.from(e.childNodes), s, n.fast);
  if (
    (a.append(...c.filter((u) => !!u)),
    o !== null && a instanceof HTMLSelectElement)
  ) {
    a.value = o;
    for (let u of a.options)
      u.value === o
        ? u.setAttribute("selected", "")
        : u.removeAttribute("selected");
  }
  return (
    i !== null && a instanceof HTMLTextAreaElement && (a.textContent = i),
    a
  );
}
function bd(e) {
  return e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function vd(e) {
  let t = Array.isArray(e) ? e : [e];
  for (let n of t)
    n instanceof RegExp
      ? Wr.push(n)
      : typeof n == "string"
        ? Wr.push(new RegExp(bd(n), "i"))
        : console.warn("[snapdom] Ignored invalid iconFont value:", n);
}
function ve(e) {
  let t = typeof e == "string" ? e : "",
    n = [...wd, ...Wr];
  for (let r of n) if (r instanceof RegExp && r.test(t)) return !0;
  return !!(
    /icon/i.test(t) ||
    /glyph/i.test(t) ||
    /symbols/i.test(t) ||
    /feather/i.test(t) ||
    /fontawesome/i.test(t)
  );
}
function Sd(e = "") {
  let t = String(e).toLowerCase();
  return /\bmaterial\s*icons\b/.test(t) || /\bmaterial\s*symbols\b/.test(t);
}
function xd(e = "") {
  let t = Object.create(null),
    n = String(e || ""),
    r = /['"]?\s*([A-Za-z]{3,4})\s*['"]?\s*([+-]?\d+(?:\.\d+)?)\s*/g,
    o;
  for (; (o = r.exec(n));) t[o[1].toUpperCase()] = Number(o[2]);
  return t;
}
async function Ed(e, t, n) {
  let r = String(e || ""),
    o = r.toLowerCase(),
    i = String(t || "").toLowerCase();
  if (/\bmaterial\s*icons\b/.test(o) && !/\bsymbols\b/.test(o))
    return { familyForMeasure: r, familyForCanvas: r };
  if (!/\bmaterial\s*symbols\b/.test(o))
    return { familyForMeasure: r, familyForCanvas: r };
  let a = n && (n.FILL ?? n.fill),
    l = "outlined";
  /\brounded\b/.test(i) || /\bround\b/.test(i)
    ? (l = "rounded")
    : /\bsharp\b/.test(i)
      ? (l = "sharp")
      : /\boutlined\b/.test(i) && (l = "outlined");
  let s = a === 1,
    c = null;
  if (
    (s &&
      (l === "outlined" && tt.materialIconsFilled
        ? (c = { url: tt.materialIconsFilled, alias: "snapdom-mi-filled" })
        : l === "rounded" && tt.materialIconsRound
          ? (c = { url: tt.materialIconsRound, alias: "snapdom-mi-round" })
          : l === "sharp" &&
            tt.materialIconsSharp &&
            (c = { url: tt.materialIconsSharp, alias: "snapdom-mi-sharp" })),
    !c)
  )
    return { familyForMeasure: r, familyForCanvas: r };
  if (!Xa.has(c.alias))
    try {
      let d = new FontFace(c.alias, `url(${c.url})`, {
        style: "normal",
        weight: "400",
      });
      (document.fonts.add(d), await d.load(), Xa.set(c.alias, !0));
    } catch {
      return { familyForMeasure: r, familyForCanvas: r };
    }
  let u = `"${c.alias}"`;
  return { familyForMeasure: u, familyForCanvas: u };
}
async function Cd(e = "Material Icons", t = 24) {
  try {
    await Promise.all([
      document.fonts.load(`400 ${t}px "${String(e).replace(/["']/g, "")}"`),
      document.fonts.ready,
    ]);
  } catch {}
}
function Ad(e) {
  let t = e.getPropertyValue("-webkit-text-fill-color")?.trim() || "",
    n =
      /^transparent$/i.test(t) ||
      /rgba?\(\s*0\s*,\s*0\s*,\s*0\s*,\s*0\s*\)/i.test(t);
  if (t && !n && t.toLowerCase() !== "currentcolor") return t;
  let r = e.color?.trim();
  return r && r !== "inherit" ? r : "#000";
}
async function _d(
  e,
  {
    family: t = "Material Icons",
    weight: n = "normal",
    fontSize: r = 32,
    color: o = "#000",
    variation: i = "",
    className: a = "",
  } = {},
) {
  let l = String(t || "").replace(/^['"]+|['"]+$/g, ""),
    s = window.devicePixelRatio || 1,
    c = xd(i),
    { familyForMeasure: u, familyForCanvas: d } = await Ed(l, a, c);
  await Cd(d.replace(/^["']+|["']+$/g, ""), r);
  let f = document.createElement("span");
  ((f.textContent = e),
    (f.style.position = "absolute"),
    (f.style.visibility = "hidden"),
    (f.style.left = "-99999px"),
    (f.style.whiteSpace = "nowrap"),
    (f.style.fontFamily = u),
    (f.style.fontWeight = String(n || "normal")),
    (f.style.fontSize = `${r}px`),
    (f.style.lineHeight = "1"),
    (f.style.margin = "0"),
    (f.style.padding = "0"),
    (f.style.fontFeatureSettings = "'liga' 1"),
    (f.style.fontVariantLigatures = "normal"),
    (f.style.color = o),
    document.body.appendChild(f));
  let h = f.getBoundingClientRect(),
    g = Math.max(1, Math.ceil(h.width)),
    p = Math.max(1, Math.ceil(h.height));
  document.body.removeChild(f);
  let m = document.createElement("canvas");
  ((m.width = g * s), (m.height = p * s));
  let y = m.getContext("2d");
  (y.scale(s, s),
    (y.font = `${n ? `${n} ` : ""}${r}px ${d}`),
    (y.textAlign = "left"),
    (y.textBaseline = "top"),
    (y.fillStyle = o));
  try {
    y.fontKerning = "normal";
  } catch {}
  return (y.fillText(e, 0, 0), { dataUrl: m.toDataURL(), width: g, height: p });
}
async function Md(e, t) {
  if (!(e instanceof Element)) return 0;
  let n = '.material-icons, [class*="material-symbols"]',
    r = Array.from(e.querySelectorAll(n)).filter(
      (a) => a && a.textContent && a.textContent.trim(),
    );
  if (r.length === 0) return 0;
  let o =
      t instanceof Element
        ? Array.from(t.querySelectorAll(n)).filter(
            (a) => a && a.textContent && a.textContent.trim(),
          )
        : [],
    i = 0;
  for (let a = 0; a < r.length; a++) {
    let l = r[a],
      s = o[a] || null;
    try {
      let c = getComputedStyle(s || l),
        u = c.fontFamily || "Material Icons";
      if (!Sd(u)) continue;
      let d = (s || l).textContent.trim();
      if (!d) continue;
      let f = parseInt(c.fontSize, 10) || 24,
        h = c.fontWeight && c.fontWeight !== "normal" ? c.fontWeight : "normal",
        g = Ad(c),
        p =
          c.fontVariationSettings && c.fontVariationSettings !== "normal"
            ? c.fontVariationSettings
            : "",
        m = (s || l).className || "",
        {
          dataUrl: y,
          width: b,
          height: v,
        } = await _d(d, {
          family: u,
          weight: h,
          fontSize: f,
          color: g,
          variation: p,
          className: m,
        });
      l.textContent = "";
      let w = l.ownerDocument.createElement("img");
      ((w.src = y),
        (w.alt = d),
        (w.style.height = `${f}px`),
        (w.style.width = `${Math.max(1, Math.round((b / v) * f))}px`),
        (w.style.objectFit = "contain"),
        (w.style.verticalAlign =
          getComputedStyle(l).verticalAlign || "baseline"),
        l.appendChild(w),
        i++);
    } catch {}
  }
  return i;
}
async function Ld(e, t, n, r = 32, o = "#000") {
  t = t.replace(/^['"]+|['"]+$/g, "");
  let i = window.devicePixelRatio || 1;
  try {
    await document.fonts.ready;
  } catch {}
  let a = document.createElement("span");
  ((a.textContent = e),
    (a.style.position = "absolute"),
    (a.style.visibility = "hidden"),
    (a.style.fontFamily = `"${t}"`),
    (a.style.fontWeight = n || "normal"),
    (a.style.fontSize = `${r}px`),
    (a.style.lineHeight = "1"),
    (a.style.whiteSpace = "nowrap"),
    (a.style.padding = "0"),
    (a.style.margin = "0"),
    document.body.appendChild(a));
  let l = a.getBoundingClientRect(),
    s = Math.ceil(l.width),
    c = Math.ceil(l.height);
  document.body.removeChild(a);
  let u = document.createElement("canvas");
  ((u.width = Math.max(1, s * i)), (u.height = Math.max(1, c * i)));
  let d = u.getContext("2d");
  return (
    d.scale(i, i),
    (d.font = n ? `${n} ${r}px "${t}"` : `${r}px "${t}"`),
    (d.textAlign = "left"),
    (d.textBaseline = "top"),
    (d.fillStyle = o),
    d.fillText(e, 0, 0),
    { dataUrl: u.toDataURL(), width: s, height: c }
  );
}
function Kr(e) {
  if (!e) return "";
  for (let t of e.split(",")) {
    let n = t.trim().replace(/^['"]+|['"]+$/g, "");
    if (n && !El.has(n.toLowerCase())) return n;
  }
  return "";
}
function Td(e) {
  if (!e) return [];
  let t = [];
  for (let n of e.split(",")) {
    let r = n.trim().replace(/^['"]+|['"]+$/g, "");
    r && (El.has(r.toLowerCase()) || t.push(r));
  }
  return t;
}
function vn(e) {
  let t = String(e ?? "400")
    .trim()
    .toLowerCase();
  if (t === "normal") return 400;
  if (t === "bold") return 700;
  let n = parseInt(t, 10);
  return Number.isFinite(n) ? Math.min(900, Math.max(100, n)) : 400;
}
function Sn(e) {
  let t = String(e ?? "normal")
    .trim()
    .toLowerCase();
  return t.startsWith("italic")
    ? "italic"
    : t.startsWith("oblique")
      ? "oblique"
      : "normal";
}
function $d(e) {
  let t = String(e ?? "100%").match(/(\d+(?:\.\d+)?)\s*%/);
  return t ? Math.max(50, Math.min(200, parseFloat(t[1]))) : 100;
}
function Rd(e) {
  let t = String(e || "400").trim(),
    n = t.match(/^(\d{2,3})\s+(\d{2,3})$/);
  if (n) {
    let o = vn(n[1]),
      i = vn(n[2]);
    return { min: Math.min(o, i), max: Math.max(o, i) };
  }
  let r = vn(t);
  return { min: r, max: r };
}
function Od(e) {
  let t = String(e || "normal")
    .trim()
    .toLowerCase();
  return t === "italic"
    ? { kind: "italic" }
    : t.startsWith("oblique")
      ? { kind: "oblique" }
      : { kind: "normal" };
}
function Id(e) {
  let t = String(e || "100%").trim(),
    n = t.match(/(\d+(?:\.\d+)?)\s*%\s+(\d+(?:\.\d+)?)\s*%/);
  if (n) {
    let i = parseFloat(n[1]),
      a = parseFloat(n[2]);
    return { min: Math.min(i, a), max: Math.max(i, a) };
  }
  let r = t.match(/(\d+(?:\.\d+)?)\s*%/),
    o = r ? parseFloat(r[1]) : 100;
  return { min: o, max: o };
}
function Nd(e) {
  return !e || typeof e != "string"
    ? ""
    : e
        .replace(/\s+(variable|vf|v[0-9]+)$/i, "")
        .trim()
        .toLowerCase()
        .replace(/\s+/g, "-");
}
function Pd(e, t, n = []) {
  if (!e) return !1;
  try {
    let r = new URL(e, location.href);
    if (r.origin === location.origin) return !0;
    let o = r.host.toLowerCase();
    if (
      [
        "fonts.googleapis.com",
        "fonts.gstatic.com",
        "use.typekit.net",
        "p.typekit.net",
        "kit.fontawesome.com",
        "use.fontawesome.com",
        "cdn.jsdelivr.net",
        "unpkg.com",
        "cdnjs.cloudflare.com",
        "esm.sh",
      ].some((a) => o.endsWith(a)) ||
      n.some((a) => o === a.toLowerCase() || o.endsWith("." + a.toLowerCase()))
    )
      return !0;
    let i = (r.pathname + r.search).toLowerCase();
    if (
      /\bfont(s)?\b/.test(i) ||
      /\.woff2?(\b|$)/.test(i) ||
      kd.some((a) => i.includes(a))
    )
      return !0;
    for (let a of t) {
      let l = a.toLowerCase().replace(/\s+/g, "+"),
        s = a.toLowerCase().replace(/\s+/g, "-"),
        c = Nd(a);
      if (i.includes(l) || i.includes(s) || (c && i.includes(c))) return !0;
    }
    return !1;
  } catch {
    return !1;
  }
}
function Fd(e) {
  let t = new Set();
  for (let n of e || []) {
    let r = String(n).split("__")[0]?.trim();
    r && t.add(r);
  }
  return t;
}
function Ya(e, t) {
  return (
    e &&
    e.replace(/url\(\s*(['"]?)([^)'"]+)\1\s*\)/g, (n, r, o) => {
      let i = (o || "").trim();
      if (!i || /^data:|^blob:|^https?:|^file:|^about:/i.test(i)) return n;
      let a = i;
      try {
        a = new URL(i, t || location.href).href;
      } catch {}
      return `url("${a}")`;
    })
  );
}
async function zd(e, t, n) {
  if (!e) return e;
  let r = new Set();
  function o(l, s) {
    try {
      return new URL(l, s || location.href).href;
    } catch {
      return l;
    }
  }
  async function i(l, s, c = 0) {
    if (c > En)
      return (
        console.warn(`[snapDOM] @import depth exceeded (${En}) at ${s}`),
        l
      );
    let u = "",
      d = 0,
      f;
    for (; (f = Br.exec(l));) {
      ((u += l.slice(d, f.index)), (d = Br.lastIndex));
      let h = (f[2] || f[4] || "").trim(),
        g = o(h, s);
      if (r.has(g)) {
        console.warn(`[snapDOM] Skipping circular @import: ${g}`);
        continue;
      }
      r.add(g);
      let p = "";
      try {
        let m = await re(g, { as: "text", useProxy: n, silent: !0 });
        m.ok && typeof m.data == "string" && (p = m.data);
      } catch {}
      p
        ? ((p = Ya(p, g)),
          (p = await i(p, g, c + 1)),
          (u += `
/* inlined: ${g} */
${p}
`))
        : (u += f[0]);
    }
    return ((u += l.slice(d)), u);
  }
  let a = Ya(e, t || location.href);
  return ((a = await i(a, t || location.href, 0)), a);
}
function Al(e) {
  if (!e) return [];
  let t = [],
    n = e
      .split(",")
      .map((r) => r.trim())
      .filter(Boolean);
  for (let r of n) {
    let o = r.match(/^U\+([0-9A-Fa-f?]+)(?:-([0-9A-Fa-f?]+))?$/);
    if (!o) continue;
    let i = o[1],
      a = o[2],
      l = (s) => {
        if (!s.includes("?")) return parseInt(s, 16);
        let c = parseInt(s.replace(/\?/g, "0"), 16),
          u = parseInt(s.replace(/\?/g, "F"), 16);
        return [c, u];
      };
    if (a) {
      let s = l(i),
        c = l(a),
        u = Array.isArray(s) ? s[0] : s,
        d = Array.isArray(c) ? c[1] : c;
      t.push([Math.min(u, d), Math.max(u, d)]);
    } else {
      let s = l(i);
      Array.isArray(s) ? t.push([s[0], s[1]]) : t.push([s, s]);
    }
  }
  return t;
}
function _l(e, t) {
  if (!t.length || !e || e.size === 0) return !0;
  for (let n of e) for (let [r, o] of t) if (n >= r && n <= o) return !0;
  return !1;
}
function Qr(e, t) {
  let n = [];
  if (!e) return n;
  for (let r of e.matchAll(Cl)) {
    let o = (r[2] || "").trim();
    if (!(!o || o.startsWith("data:"))) {
      if (!/^https?:/i.test(o))
        try {
          o = new URL(o, t || location.href).href;
        } catch {}
      n.push(o);
    }
  }
  return n;
}
async function Ml(e, t, n = "") {
  let r = e;
  for (let o of e.matchAll(Cl)) {
    let i = Xr(o[0]);
    if (!i) continue;
    let a = i;
    if (!a.startsWith("http") && !a.startsWith("data:"))
      try {
        a = new URL(a, t || location.href).href;
      } catch {}
    if (!ve(a)) {
      if (C.resource?.has(a)) {
        (C.font?.add(a), (r = r.replace(o[0], `url(${C.resource.get(a)})`)));
        continue;
      }
      if (!C.font?.has(a))
        try {
          let l = await re(a, { as: "dataURL", useProxy: n, silent: !0 });
          if (l.ok && typeof l.data == "string") {
            let s = l.data;
            (C.resource?.set(a, s),
              C.font?.add(a),
              (r = r.replace(o[0], `url(${s})`)));
          }
        } catch {
          console.warn("[snapDOM] Failed to fetch font resource:", a);
        }
    }
  }
  return r;
}
function Hd(e) {
  if (!e.length) return null;
  let t = (a, l) => e.some(([s, c]) => !(c < a || s > l)),
    n = t(0, 255) || t(305, 305),
    r = t(256, 591) || t(7680, 7935),
    o = t(880, 1023),
    i = t(1024, 1279);
  return t(7840, 7929) || t(258, 259) || t(416, 417) || t(431, 432)
    ? "vietnamese"
    : i
      ? "cyrillic"
      : o
        ? "greek"
        : r
          ? "latin-ext"
          : n
            ? "latin"
            : null;
}
function Za(e = {}) {
  let t = new Set((e.families || []).map((o) => String(o).toLowerCase())),
    n = new Set((e.domains || []).map((o) => String(o).toLowerCase())),
    r = new Set((e.subsets || []).map((o) => String(o).toLowerCase()));
  return (o, i) => {
    if (t.size && t.has(o.family.toLowerCase())) return !0;
    if (n.size)
      for (let a of o.srcUrls)
        try {
          if (n.has(new URL(a).host.toLowerCase())) return !0;
        } catch {}
    if (r.size) {
      let a = Hd(i);
      if (a && r.has(a)) return !0;
    }
    return !1;
  };
}
function Wd(e) {
  if (!e) return e;
  let t = /@font-face[^{}]*\{[^}]*\}/gi,
    n = new Set(),
    r = [];
  for (let i of e.match(t) || []) {
    let a = i.match(/font-family:\s*([^;]+);/i)?.[1] || "",
      l = Kr(a),
      s = (i.match(/font-weight:\s*([^;]+);/i)?.[1] || "400").trim(),
      c = (i.match(/font-style:\s*([^;]+);/i)?.[1] || "normal").trim(),
      u = (i.match(/font-stretch:\s*([^;]+);/i)?.[1] || "100%").trim(),
      d = (i.match(/unicode-range:\s*([^;]+);/i)?.[1] || "").trim(),
      f = (i.match(/src\s*:\s*([^;}]+)[;}]/i)?.[1] || "").trim(),
      h = Qr(f, location.href),
      g = h.length
        ? h
            .map((m) => String(m).toLowerCase())
            .sort()
            .join("|")
        : f.toLowerCase(),
      p = [String(l || "").toLowerCase(), s, c, u, d.toLowerCase(), g].join(
        "|",
      );
    n.has(p) || (n.add(p), r.push(i));
  }
  if (r.length === 0) return e;
  let o = 0;
  return e.replace(t, () => r[o++] || "");
}
function Bd(e, t, n, r, o) {
  let i = Array.from(e || [])
      .sort()
      .join("|"),
    a = t
      ? JSON.stringify({
          families: (t.families || [])
            .map((u) => String(u).toLowerCase())
            .sort(),
          domains: (t.domains || []).map((u) => String(u).toLowerCase()).sort(),
          subsets: (t.subsets || []).map((u) => String(u).toLowerCase()).sort(),
        })
      : "",
    l = (n || [])
      .map(
        (u) =>
          `${(u.family || "").toLowerCase()}::${u.weight || "normal"}::${u.style || "normal"}::${u.src || ""}`,
      )
      .sort()
      .join("|"),
    s = r || "",
    c = (o || [])
      .map((u) => String(u).toLowerCase())
      .sort()
      .join("|");
  return `fonts-embed-css::req=${i}::ex=${a}::lf=${l}::px=${s}::fd=${c}`;
}
async function Ll(e, t, n, r) {
  let o;
  try {
    o = e.cssRules || [];
  } catch {
    return;
  }
  let i = (a, l) => {
    try {
      return new URL(a, l || location.href).href;
    } catch {
      return a;
    }
  };
  for (let a of o) {
    if (a.type === CSSRule.IMPORT_RULE && a.styleSheet) {
      let l = a.href ? i(a.href, t) : t;
      if (r.depth >= En) {
        console.warn(`[snapDOM] CSSOM import depth exceeded (${En}) at ${l}`);
        continue;
      }
      if (l && r.visitedSheets.has(l)) {
        console.warn(`[snapDOM] Skipping circular CSSOM import: ${l}`);
        continue;
      }
      l && r.visitedSheets.add(l);
      let s = { ...r, depth: (r.depth || 0) + 1 };
      await Ll(a.styleSheet, l, n, s);
      continue;
    }
    if (a.type === CSSRule.FONT_FACE_RULE) {
      let l = (a.style.getPropertyValue("font-family") || "").trim(),
        s = Kr(l);
      if (!s || ve(s)) continue;
      let c = (a.style.getPropertyValue("font-weight") || "400").trim(),
        u = (a.style.getPropertyValue("font-style") || "normal").trim(),
        d = (a.style.getPropertyValue("font-stretch") || "100%").trim(),
        f = (a.style.getPropertyValue("src") || "").trim(),
        h = (a.style.getPropertyValue("unicode-range") || "").trim();
      if (!r.faceMatchesRequired(s, u, c, d)) continue;
      let g = Al(h);
      if (!_l(r.usedCodepoints, g)) continue;
      let p = {
        family: s,
        weightSpec: c,
        styleSpec: u,
        stretchSpec: d,
        unicodeRange: h,
        srcRaw: f,
        srcUrls: Qr(f, t || location.href),
        href: t || location.href,
      };
      if (r.simpleExcluder && r.simpleExcluder(p, g)) continue;
      if (/url\(/i.test(f)) {
        let m = await Ml(f, t || location.href, r.useProxy);
        await n(
          `@font-face{font-family:${s};src:${m};font-style:${u};font-weight:${c};font-stretch:${d};${h ? `unicode-range:${h};` : ""}}`,
        );
      } else
        await n(
          `@font-face{font-family:${s};src:${f};font-style:${u};font-weight:${c};font-stretch:${d};${h ? `unicode-range:${h};` : ""}}`,
        );
    }
  }
}
async function qd({
  required: e,
  usedCodepoints: t,
  exclude: n = void 0,
  localFonts: r = [],
  useProxy: o = "",
  fontStylesheetDomains: i = [],
} = {}) {
  (e instanceof Set || (e = new Set()), t instanceof Set || (t = new Set()));
  let a = new Map();
  for (let m of e) {
    let [y, b, v, w] = String(m).split("__");
    if (!y) continue;
    let x = a.get(y) || [];
    (x.push({ w: parseInt(b, 10), s: v, st: parseInt(w, 10) }), a.set(y, x));
  }
  function l(m, y, b, v) {
    if (!a.has(m)) return !1;
    let w = a.get(m),
      x = Rd(b),
      A = Od(y),
      S = Id(v),
      E = x.min !== x.max,
      k = x.min,
      U = (T) =>
        (A.kind === "normal" && T === "normal") ||
        (A.kind !== "normal" && (T === "italic" || T === "oblique")),
      F = !1;
    for (let T of w) {
      let L = E ? T.w >= x.min && T.w <= x.max : T.w === k,
        z = U(Sn(T.s)),
        Y = T.st >= S.min && T.st <= S.max;
      if (L && z && Y) {
        F = !0;
        break;
      }
    }
    if (F) return !0;
    if (!E)
      for (let T of w) {
        let L = U(Sn(T.s)),
          z = T.st >= S.min && T.st <= S.max;
        if (Math.abs(k - T.w) <= 300 && L && z) return !0;
      }
    if (!E && A.kind === "normal" && w.some((T) => Sn(T.s) !== "normal"))
      for (let T of w) {
        let L = Math.abs(k - T.w) <= 300,
          z = T.st >= S.min && T.st <= S.max;
        if (L && z) return !0;
      }
    return !1;
  }
  let s = Za(n),
    c = Bd(e, n, r, o, i);
  if (C.resource?.has(c)) return C.resource.get(c);
  let u = Fd(e),
    d = [],
    f = Br;
  for (let m of document.querySelectorAll("style")) {
    let y = m.textContent || "";
    for (let b of y.matchAll(f)) {
      let v = (b[2] || b[4] || "").trim();
      !v ||
        ve(v) ||
        document.querySelector(`link[rel="stylesheet"][href="${v}"]`) ||
        d.push(v);
    }
  }
  d.length &&
    (await Promise.all(
      d.map(
        (m) =>
          new Promise((y) => {
            if (document.querySelector(`link[rel="stylesheet"][href="${m}"]`))
              return y(null);
            let b = document.createElement("link");
            ((b.rel = "stylesheet"),
              (b.href = m),
              b.setAttribute("data-snapdom", "injected-import"),
              (b.onload = () => y(b)),
              (b.onerror = () => y(null)),
              document.head.appendChild(b));
          }),
      ),
    ));
  let h = "",
    g = Array.from(document.querySelectorAll('link[rel="stylesheet"]')).filter(
      (m) => !!m.href,
    );
  for (let m of g)
    try {
      if (ve(m.href)) continue;
      let y = "",
        b = !1;
      try {
        b = new URL(m.href, location.href).origin === location.origin;
      } catch {}
      if (!b) {
        let w = Array.isArray(i) ? i : [];
        if (!Pd(m.href, u, w)) continue;
      }
      if (b) {
        let w = Array.from(document.styleSheets).find((x) => x.href === m.href);
        if (w)
          try {
            let x = w.cssRules || [];
            y = Array.from(x)
              .map((A) => A.cssText)
              .join("");
          } catch {}
      }
      if (!y) {
        let w = await re(m.href, { as: "text", useProxy: o });
        if ((w?.ok && typeof w.data == "string" && (y = w.data), ve(m.href)))
          continue;
      }
      y = await zd(y, m.href, o);
      let v = "";
      for (let w of y.match(Dd) || []) {
        let x = (w.match(/font-family:\s*([^;]+);/i)?.[1] || "").trim(),
          A = Kr(x);
        if (!A || ve(A)) continue;
        let S = (w.match(/font-weight:\s*([^;]+);/i)?.[1] || "400").trim(),
          E = (w.match(/font-style:\s*([^;]+);/i)?.[1] || "normal").trim(),
          k = (w.match(/font-stretch:\s*([^;]+);/i)?.[1] || "100%").trim(),
          U = (w.match(/unicode-range:\s*([^;]+);/i)?.[1] || "").trim(),
          F = (w.match(/src\s*:\s*([^;}]+)[;}]/i)?.[1] || "").trim(),
          T = Qr(F, m.href);
        if (!l(A, E, S, k)) continue;
        let L = Al(U);
        if (!_l(t, L)) continue;
        let z = {
          family: A,
          weightSpec: S,
          styleSpec: E,
          stretchSpec: k,
          unicodeRange: U,
          srcRaw: F,
          srcUrls: T,
          href: m.href,
        };
        if (n && s(z, L)) continue;
        let Y = /url\(/i.test(F) ? await Ml(w, m.href, o) : w;
        v += Y;
      }
      v.trim() && (h += v);
    } catch {
      console.warn("[snapDOM] Failed to process stylesheet:", m.href);
    }
  let p = {
    requiredIndex: a,
    usedCodepoints: t,
    faceMatchesRequired: l,
    simpleExcluder: n ? Za(n) : null,
    useProxy: o,
    visitedSheets: new Set(),
    depth: 0,
  };
  for (let m of document.styleSheets)
    if (!(m.href && g.some((y) => y.href === m.href)))
      try {
        let y = m.href || location.origin + "/";
        (y && p.visitedSheets.add(y),
          await Ll(
            m,
            y,
            async (b) => {
              h += b;
            },
            p,
          ));
      } catch {}
  try {
    for (let m of document.fonts || []) {
      if (!m || !m.family || m.status !== "loaded" || !m._snapdomSrc) continue;
      let y = String(m.family).replace(/^['"]+|['"]+$/g, "");
      if (
        ve(y) ||
        !a.has(y) ||
        (n?.families &&
          n.families.some((v) => String(v).toLowerCase() === y.toLowerCase()))
      )
        continue;
      let b = m._snapdomSrc;
      if (!String(b).startsWith("data:")) {
        if (C.resource?.has(m._snapdomSrc))
          ((b = C.resource.get(m._snapdomSrc)), C.font?.add(m._snapdomSrc));
        else if (!C.font?.has(m._snapdomSrc))
          try {
            let v = await re(m._snapdomSrc, {
              as: "dataURL",
              useProxy: o,
              silent: !0,
            });
            if (v.ok && typeof v.data == "string")
              ((b = v.data),
                C.resource?.set(m._snapdomSrc, b),
                C.font?.add(m._snapdomSrc));
            else continue;
          } catch {
            console.warn(
              "[snapDOM] Failed to fetch dynamic font src:",
              m._snapdomSrc,
            );
            continue;
          }
      }
      h += `@font-face{font-family:'${y}';src:url(${b});font-style:${m.style || "normal"};font-weight:${m.weight || "normal"};}`;
    }
  } catch {}
  for (let m of r) {
    if (!m || typeof m != "object") continue;
    let y = String(m.family || "").replace(/^['"]+|['"]+$/g, "");
    if (
      !y ||
      ve(y) ||
      !a.has(y) ||
      (n?.families &&
        n.families.some((S) => String(S).toLowerCase() === y.toLowerCase()))
    )
      continue;
    let b = m.weight != null ? String(m.weight) : "normal",
      v = m.style != null ? String(m.style) : "normal",
      w = m.stretchPct != null ? `${m.stretchPct}%` : "100%",
      x = String(m.src || ""),
      A = x;
    if (!A.startsWith("data:")) {
      if (C.resource?.has(x)) ((A = C.resource.get(x)), C.font?.add(x));
      else if (!C.font?.has(x))
        try {
          let S = await re(x, { as: "dataURL", useProxy: o, silent: !0 });
          if (S.ok && typeof S.data == "string")
            ((A = S.data), C.resource?.set(x, A), C.font?.add(x));
          else continue;
        } catch {
          console.warn("[snapDOM] Failed to fetch localFonts src:", x);
          continue;
        }
    }
    h += `@font-face{font-family:'${y}';src:url(${A});font-style:${v};font-weight:${b};font-stretch:${w};}`;
  }
  return (h && ((h = Wd(h)), C.resource?.set(c, h)), h);
}
function kl(e) {
  let t = new Set();
  if (!e) return t;
  let n = document.createTreeWalker(e, NodeFilter.SHOW_ELEMENT, null),
    r = (a) => {
      let l = Td(a.fontFamily);
      if (l.length)
        for (let s of l) {
          let c = (u, d, f) => `${s}__${vn(u)}__${Sn(d)}__${$d(f)}`;
          t.add(c(a.fontWeight, a.fontStyle, a.fontStretch));
        }
    };
  r(getComputedStyle(e));
  let o = getComputedStyle(e, "::before");
  o && o.content && o.content !== "none" && r(o);
  let i = getComputedStyle(e, "::after");
  for (i && i.content && i.content !== "none" && r(i); n.nextNode();) {
    let a = n.currentNode,
      l = getComputedStyle(a);
    r(l);
    let s = getComputedStyle(a, "::before");
    s && s.content && s.content !== "none" && r(s);
    let c = getComputedStyle(a, "::after");
    c && c.content && c.content !== "none" && r(c);
  }
  return t;
}
function Ud(e) {
  let t = new Set(),
    n = (o) => {
      if (o) for (let i of o) t.add(i.codePointAt(0));
    },
    r = document.createTreeWalker(
      e,
      NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
      null,
    );
  for (; r.nextNode();) {
    let o = r.currentNode;
    if (o.nodeType === Node.TEXT_NODE) n(o.nodeValue || "");
    else if (o.nodeType === Node.ELEMENT_NODE) {
      let i = o;
      for (let a of ["::before", "::after"]) {
        let l = getComputedStyle(i, a)?.getPropertyValue("content");
        if (!(!l || l === "none"))
          if (/^"/.test(l) || /^'/.test(l)) n(l.slice(1, -1));
          else {
            let s = l.match(/\\[0-9A-Fa-f]{1,6}/g);
            if (s)
              for (let c of s)
                try {
                  t.add(parseInt(c.slice(1), 16));
                } catch {}
          }
      }
    }
  }
  return t;
}
async function Tl(e, t = 2) {
  try {
    await document.fonts.ready;
  } catch {}
  let n = Array.from(e || []).filter(Boolean);
  if (n.length === 0) return;
  let r = () => {
    let o = document.createElement("div");
    o.style.cssText =
      "position:absolute!important;left:-9999px!important;top:0!important;opacity:0!important;pointer-events:none!important;contain:layout size style;";
    for (let i of n) {
      let a = document.createElement("span");
      ((a.textContent = "AaBbGg1234\xC1\xC9\xCD\xD3\xDA\xE7\xF1\u2014\u221E"),
        (a.style.fontFamily = `"${i}"`),
        (a.style.fontWeight = "700"),
        (a.style.fontStyle = "italic"),
        (a.style.fontSize = "32px"),
        (a.style.lineHeight = "1"),
        (a.style.whiteSpace = "nowrap"),
        (a.style.margin = "0"),
        (a.style.padding = "0"),
        o.appendChild(a));
    }
    (document.body.appendChild(o), o.offsetWidth, document.body.removeChild(o));
  };
  for (let o = 0; o < Math.max(1, t); o++)
    (r(),
      await new Promise((i) =>
        requestAnimationFrame(() => requestAnimationFrame(i)),
      ));
}
function Vd(e) {
  return /\bcounter\s*\(|\bcounters\s*\(/.test(e || "");
}
function Gd(e) {
  return (e || "").replace(/"([^"]*)"/g, "$1");
}
function Ka(e, t = !1) {
  let n = "",
    r = Math.max(1, e);
  for (; r > 0;)
    (r--,
      (n = String.fromCharCode(97 + (r % 26)) + n),
      (r = Math.floor(r / 26)));
  return t ? n.toUpperCase() : n;
}
function Qa(e, t = !0) {
  let n = [
      [1e3, "M"],
      [900, "CM"],
      [500, "D"],
      [400, "CD"],
      [100, "C"],
      [90, "XC"],
      [50, "L"],
      [40, "XL"],
      [10, "X"],
      [9, "IX"],
      [5, "V"],
      [4, "IV"],
      [1, "I"],
    ],
    r = Math.max(1, Math.min(3999, e)),
    o = "";
  for (let [i, a] of n) for (; r >= i;) ((o += a), (r -= i));
  return t ? o : o.toLowerCase();
}
function Ja(e, t) {
  switch ((t || "decimal").toLowerCase()) {
    case "decimal":
      return String(e);
    case "decimal-leading-zero": {
      let n = Math.abs(e);
      return (e < 0 ? "-" : "") + (n < 10 ? "0" : "") + String(n);
    }
    case "lower-alpha":
      return Ka(e, !1);
    case "upper-alpha":
      return Ka(e, !0);
    case "lower-roman":
      return Qa(e, !1);
    case "upper-roman":
      return Qa(e, !0);
    default:
      return String(e);
  }
}
function jd(e) {
  let t = () => C?.session?.__counterEpoch ?? 0,
    n = t(),
    r = new WeakMap(),
    o = e instanceof Document ? e.documentElement : e,
    i = (f) => f && f.tagName === "LI",
    a = (f) => {
      let h = 0,
        g = f?.parentElement;
      if (!g) return 0;
      for (let p of g.children) {
        if (p === f) break;
        p.tagName === "LI" && h++;
      }
      return h;
    },
    l = (f) => {
      let h = new Map();
      for (let [g, p] of f) h.set(g, p.slice());
      return h;
    },
    s = (f, h, g) => {
      let p = l(f),
        m;
      try {
        m = g.style?.counterReset || getComputedStyle(g).counterReset;
      } catch {}
      if (m && m !== "none")
        for (let v of m.split(",")) {
          let w = v.trim().split(/\s+/),
            x = w[0],
            A = Number.isFinite(Number(w[1])) ? Number(w[1]) : 0;
          if (!x) continue;
          let S = h.get(x);
          if (S && S.length) {
            let E = S.slice();
            (E.push(A), p.set(x, E));
          } else p.set(x, [A]);
        }
      let y;
      try {
        y = g.style?.counterSet || getComputedStyle(g).counterSet;
      } catch {}
      if (y && y !== "none")
        for (let v of y.split(",")) {
          let w = v.trim().split(/\s+/),
            x = w[0],
            A = Number.isFinite(Number(w[1])) ? Number(w[1]) : 0;
          if (!x) continue;
          let S = p.get(x) || [];
          (S.length === 0 && S.push(0), (S[S.length - 1] = A), p.set(x, S));
        }
      let b;
      try {
        b = g.style?.counterIncrement || getComputedStyle(g).counterIncrement;
      } catch {}
      if (b && b !== "none")
        for (let v of b.split(",")) {
          let w = v.trim().split(/\s+/),
            x = w[0],
            A = Number.isFinite(Number(w[1])) ? Number(w[1]) : 1;
          if (!x) continue;
          let S = p.get(x) || [];
          (S.length === 0 && S.push(0), (S[S.length - 1] += A), p.set(x, S));
        }
      try {
        if (getComputedStyle(g).display === "list-item" && i(g)) {
          let v = g.parentElement,
            w = 1;
          if (v && v.tagName === "OL") {
            let A = v.getAttribute("start"),
              S = Number.isFinite(Number(A)) ? Number(A) : 1,
              E = a(g),
              k = g.getAttribute("value");
            w = Number.isFinite(Number(k)) ? Number(k) : S + E;
          } else w = 1 + a(g);
          let x = p.get("list-item") || [];
          (x.length === 0 && x.push(0),
            (x[x.length - 1] = w),
            p.set("list-item", x));
        }
      } catch {}
      return p;
    },
    c = (f, h, g) => {
      let p = s(g, h, f);
      r.set(f, p);
      let m = p;
      for (let b of f.children) m = c(b, p, m);
      let y = new Map();
      for (let [b, v] of g) {
        let w = v.length,
          x = m.get(b);
        y.set(b, x && x.length ? x.slice(0, w) : v.slice());
      }
      for (let [b, v] of m)
        !y.has(b) && v.length && !h.has(b) && y.set(b, v.slice(0, 1));
      return y;
    },
    u = new Map();
  c(o, u, u);
  function d() {
    let f = t();
    if (f !== n) {
      n = f;
      let h = new Map();
      c(o, h, h);
    }
  }
  return {
    get(f, h) {
      d();
      let g = r.get(f)?.get(h);
      return g && g.length ? g[g.length - 1] : 0;
    },
    getStack(f, h) {
      d();
      let g = r.get(f)?.get(h);
      return g ? g.slice() : [];
    },
  };
}
function Xd(e, t, n) {
  if (!e || e === "none") return e;
  try {
    let r = /\b(counter|counters)\s*\(([^)]+)\)/g,
      o = e.replace(r, (i, a, l) => {
        let s = String(l)
          .split(",")
          .map((c) => c.trim());
        if (a === "counter") {
          let c = s[0]?.replace(/^["']|["']$/g, ""),
            u = (s[1] || "decimal").toLowerCase(),
            d = n.get(t, c);
          return Ja(d, u);
        } else {
          let c = s[0]?.replace(/^["']|["']$/g, ""),
            u = s[1]?.replace(/^["']|["']$/g, "") ?? "",
            d = (s[2] || "decimal").toLowerCase(),
            f = n.getStack(t, c);
          return f.length ? f.map((h) => Ja(h, d)).join(u) : "";
        }
      });
    return Gd(o);
  } catch {
    return "- ";
  }
}
function Yd(e, t) {
  let n = $l(e);
  return t
    ? (t.__pseudoPreflightFp !== n &&
        ((t.__pseudoPreflight = nl(e)), (t.__pseudoPreflightFp = n)),
      !!t.__pseudoPreflight)
    : nl(e);
}
function qr(e) {
  try {
    return e && e.cssRules ? e.cssRules : null;
  } catch {
    return null;
  }
}
function $l(e) {
  let t = e.querySelectorAll('style,link[rel~="stylesheet"]'),
    n = `n:${t.length}|`,
    r = 0;
  for (let i = 0; i < t.length; i++) {
    let a = t[i];
    if (a.tagName === "STYLE") {
      let l = a.textContent ? a.textContent.length : 0;
      n += `S${l}|`;
      let s = a.sheet,
        c = s ? qr(s) : null;
      c && (r += c.length);
    } else {
      let l = a.getAttribute("href") || "",
        s = a.getAttribute("media") || "all";
      n += `L${l}|m:${s}|`;
      let c = a.sheet,
        u = c ? qr(c) : null;
      u && (r += u.length);
    }
  }
  let o = e.adoptedStyleSheets;
  return ((n += `ass:${Array.isArray(o) ? o.length : 0}|tr:${r}`), n);
}
function tl(e, t, n) {
  let r = qr(e);
  if (!r) return !1;
  for (let o = 0; o < r.length; o++) {
    if (n.budget <= 0) return !1;
    let i = r[o],
      a = i && i.cssText ? i.cssText : "";
    n.budget--;
    for (let l of t) if (a.includes(l)) return !0;
    if (i && i.cssRules && i.cssRules.length)
      for (let l = 0; l < i.cssRules.length && n.budget > 0; l++) {
        let s = i.cssRules[l],
          c = s && s.cssText ? s.cssText : "";
        n.budget--;
        for (let u of t) if (c.includes(u)) return !0;
      }
    if (n.budget <= 0) return !1;
  }
  return !1;
}
function nl(e = document) {
  let t = $l(e),
    n = nt.get(e);
  if (n && n.fingerprint === t) return n.result;
  let r = [
      "::before",
      "::after",
      "::first-letter",
      ":before",
      ":after",
      ":first-letter",
      "counter(",
      "counters(",
      "counter-increment",
      "counter-reset",
    ],
    o = e.querySelectorAll("style");
  for (let a = 0; a < o.length; a++) {
    let l = o[a].textContent || "";
    for (let s of r)
      if (l.includes(s)) return (nt.set(e, { fingerprint: t, result: !0 }), !0);
  }
  let i = e.adoptedStyleSheets;
  if (Array.isArray(i) && i.length) {
    let a = { budget: el };
    try {
      for (let l of i)
        if (tl(l, r, a)) return (nt.set(e, { fingerprint: t, result: !0 }), !0);
    } catch {}
  }
  {
    let a = e.querySelectorAll('style,link[rel~="stylesheet"]'),
      l = { budget: el };
    for (let s = 0; s < a.length && l.budget > 0; s++) {
      let c = a[s],
        u = null;
      if ((c.tagName, (u = c.sheet || null), u && tl(u, r, l)))
        return (nt.set(e, { fingerprint: t, result: !0 }), !0);
    }
  }
  return e.querySelector('[style*="counter("], [style*="counters("]')
    ? (nt.set(e, { fingerprint: t, result: !0 }), !0)
    : (nt.set(e, { fingerprint: t, result: !1 }), !1);
}
function Zd(e) {
  return (e || "").replace(/"([^"]*)"/g, "$1");
}
function Kd(e) {
  if (!e) return "";
  let t = [],
    n = /"([^"]*)"/g,
    r;
  for (; (r = n.exec(e));) t.push(r[1]);
  return t.length ? t.join("") : Zd(e);
}
function Ur(e, t) {
  let n = e.parentElement,
    r = n ? ot.get(n) : null;
  return r
    ? {
        get(o, i) {
          let a = t.get(o, i),
            l = r.get(i);
          return typeof l == "number" ? Math.max(a, l) : a;
        },
        getStack(o, i) {
          let a = t.getStack(o, i);
          if (!a.length) return a;
          let l = r.get(i);
          if (typeof l == "number") {
            let s = a.slice();
            return ((s[s.length - 1] = Math.max(s[s.length - 1], l)), s);
          }
          return a;
        },
      }
    : t;
}
function Vr(e, t, n) {
  let r = new Map();
  function o(s) {
    let c = [];
    if (!s || s === "none") return c;
    for (let u of String(s).split(",")) {
      let d = u.trim().split(/\s+/),
        f = d[0],
        h = Number.isFinite(Number(d[1])) ? Number(d[1]) : void 0;
      f && c.push({ name: f, num: h });
    }
    return c;
  }
  let i = o(t?.counterReset),
    a = o(t?.counterIncrement);
  function l(s) {
    if (r.has(s)) return r.get(s).slice();
    let c = n.getStack(e, s);
    c = c.length ? c.slice() : [];
    let u = i.find((f) => f.name === s);
    if (u) {
      let f = Number.isFinite(u.num) ? u.num : 0;
      c = c.length ? [...c, f] : [f];
    }
    let d = a.find((f) => f.name === s);
    if (d) {
      let f = Number.isFinite(d.num) ? d.num : 1;
      (c.length === 0 && (c = [0]), (c[c.length - 1] += f));
    }
    return (r.set(s, c.slice()), c);
  }
  return {
    get(s, c) {
      let u = l(c);
      return u.length ? u[u.length - 1] : 0;
    },
    getStack(s, c) {
      return l(c);
    },
    __incs: a,
  };
}
function Qd(e, t, n) {
  let r;
  try {
    r = Se(e, t);
  } catch {}
  let o = r?.content;
  if (!o || o === "none" || o === "normal") return { text: "", incs: [] };
  let i = Ur(e, n),
    a = Vr(e, r, i),
    l = Vd(o) ? Xd(o, e, a) : o;
  return { text: Kd(l), incs: a.__incs || [] };
}
async function Gr(e, t, n, r) {
  if (!(e instanceof Element) || !(t instanceof Element)) return;
  let o = e.ownerDocument || document;
  if (!Yd(o, n)) return;
  let i = C?.session?.__counterEpoch ?? 0;
  if (
    (rl !== i && ((ot = new WeakMap()), n && (n.__counterCtx = null), (rl = i)),
    !n.__counterCtx)
  )
    try {
      n.__counterCtx = jd(e.ownerDocument || document);
    } catch (s) {
      O(n, "buildCounterContext failed", s);
    }
  let a = n.__counterCtx;
  for (let s of ["::before", "::after", "::first-letter"])
    try {
      let c = Se(e, s);
      if (
        !c ||
        (c.content === "none" &&
          c.backgroundImage === "none" &&
          c.backgroundColor === "transparent" &&
          (c.borderStyle === "none" || parseFloat(c.borderWidth) === 0) &&
          (!c.transform || c.transform === "none") &&
          c.display === "inline")
      )
        continue;
      if (s === "::first-letter") {
        let $ = Se(e);
        if (!(
          c.color !== $.color ||
          c.fontSize !== $.fontSize ||
          c.fontWeight !== $.fontWeight ||
          c.fontFamily !== $.fontFamily ||
          c.fontStyle !== $.fontStyle ||
          c.textTransform !== $.textTransform ||
          c.float !== $.float ||
          c.paddingTop !== $.paddingTop ||
          c.paddingRight !== $.paddingRight ||
          c.paddingBottom !== $.paddingBottom ||
          c.paddingLeft !== $.paddingLeft ||
          c.marginTop !== $.marginTop ||
          c.marginRight !== $.marginRight ||
          c.marginBottom !== $.marginBottom ||
          c.marginLeft !== $.marginLeft
        ))
          continue;
        let R = Array.from(t.childNodes).find(
          (Te) =>
            Te.nodeType === Node.TEXT_NODE && Te.textContent?.trim().length > 0,
        );
        if (!R) continue;
        let q = R.textContent,
          W = q.match(/^([^\p{L}\p{N}\s]*[\p{L}\p{N}](?:['’])?)/u)?.[0],
          ue = q.slice(W?.length || 0);
        if (!W || /[\uD800-\uDFFF]/.test(W)) continue;
        let de = document.createElement("span");
        ((de.textContent = W), (de.dataset.snapdomPseudo = "::first-letter"));
        let De = Da(c),
          He = Fr(De, "span");
        n.styleMap.set(de, He);
        let ke = document.createTextNode(ue);
        (t.replaceChild(ke, R), t.insertBefore(de, ke));
        continue;
      }
      let u = c.content ?? "",
        d = u === "" || u === "none" || u === "normal",
        { text: f, incs: h } = Qd(e, s, a),
        g = c.backgroundImage,
        p = c.backgroundColor,
        m = c.fontFamily,
        y = parseInt(c.fontSize) || 32,
        b = parseInt(c.fontWeight) || !1,
        v = c.color || "#000",
        w = c.borderStyle,
        x = parseFloat(c.borderWidth),
        A = c.transform,
        S = ve(m),
        E = !d && f !== "",
        k = g && g !== "none",
        U = p && p !== "transparent" && p !== "rgba(0, 0, 0, 0)",
        F = w && w !== "none" && x > 0,
        T = A && A !== "none";
      if (!(E || k || U || F || T)) {
        if (h && h.length && e.parentElement) {
          let $ = ot.get(e.parentElement) || new Map();
          for (let { name: R } of h) {
            if (!R) continue;
            let q = Ur(e, a),
              W = Vr(e, Se(e, s), q).get(e, R);
            $.set(R, W);
          }
          ot.set(e.parentElement, $);
        }
        continue;
      }
      let L = document.createElement("span");
      ((L.dataset.snapdomPseudo = s), (L.style.pointerEvents = "none"));
      let z = Da(c),
        Y = Fr(z, "span");
      if ((n.styleMap.set(L, Y), S && f && f.length === 1)) {
        let { dataUrl: $, width: R, height: q } = await Ld(f, m, b, y, v),
          W = document.createElement("img");
        ((W.src = $),
          (W.style = `height:${y}px;width:${(R / q) * y}px;object-fit:contain;`),
          L.appendChild(W),
          (t.dataset.snapdomHasIcon = "true"));
      } else if (f && f.startsWith("url(")) {
        let $ = Xr(f);
        if ($?.trim())
          try {
            let R = await re(xn($), { as: "dataURL", useProxy: r.useProxy });
            if (R?.ok && typeof R.data == "string") {
              let q = document.createElement("img");
              ((q.src = R.data),
                (q.style = `width:${y}px;height:auto;object-fit:contain;`),
                L.appendChild(q));
            }
          } catch (R) {
            console.error(`[snapdom] Error in pseudo ${s} for`, e, R);
          }
      } else !S && E && (L.textContent = f);
      ((L.style.backgroundImage = "none"),
        "maskImage" in L.style && (L.style.maskImage = "none"),
        "webkitMaskImage" in L.style && (L.style.webkitMaskImage = "none"));
      try {
        ((L.style.backgroundRepeat = c.backgroundRepeat),
          (L.style.backgroundSize = c.backgroundSize),
          c.backgroundPositionX && c.backgroundPositionY
            ? ((L.style.backgroundPositionX = c.backgroundPositionX),
              (L.style.backgroundPositionY = c.backgroundPositionY))
            : (L.style.backgroundPosition = c.backgroundPosition),
          (L.style.backgroundOrigin = c.backgroundOrigin),
          (L.style.backgroundClip = c.backgroundClip),
          (L.style.backgroundAttachment = c.backgroundAttachment),
          (L.style.backgroundBlendMode = c.backgroundBlendMode));
      } catch {}
      if (k)
        try {
          let $ = zr(g),
            R = await Promise.all($.map(sl));
          L.style.backgroundImage = R.join(", ");
        } catch ($) {
          console.warn(
            `[snapdom] Failed to inline background-image for ${s}`,
            $,
          );
        }
      U && (L.style.backgroundColor = p);
      let ie =
        L.childNodes.length > 0 ||
        L.textContent?.trim() !== "" ||
        k ||
        U ||
        F ||
        T;
      if (h && h.length && e.parentElement) {
        let $ = ot.get(e.parentElement) || new Map(),
          R = Ur(e, a),
          q = Vr(e, Se(e, s), R);
        for (let { name: W } of h) {
          if (!W) continue;
          let ue = q.get(e, W);
          $.set(W, ue);
        }
        ot.set(e.parentElement, $);
      }
      if (!ie) continue;
      s === "::before"
        ? ((t.dataset.snapdomHasBefore = "1"), t.insertBefore(L, t.firstChild))
        : ((t.dataset.snapdomHasAfter = "1"), t.appendChild(L));
    } catch (c) {
      console.warn(`[snapdom] Failed to capture ${s} for`, e, c);
    }
  let l = Array.from(t.children).filter((s) => !s.dataset.snapdomPseudo);
  if (n.nodeMap)
    for (let s of l) {
      let c = n.nodeMap.get(s);
      c instanceof Element && (await Gr(c, s, n, r));
    }
  else {
    let s = Array.from(e.children);
    for (let c = 0; c < Math.min(s.length, l.length); c++)
      await Gr(s[c], l[c], n, r);
  }
}
function Jd(e, t) {
  if (!e || !(e instanceof Element)) return;
  let n = e.ownerDocument || document,
    r = t || n,
    o =
      e instanceof SVGSVGElement ? [e] : Array.from(e.querySelectorAll("svg"));
  if (o.length === 0) return;
  let i = /url\(\s*#([^)]+)\)/g,
    a = [
      "fill",
      "stroke",
      "filter",
      "clip-path",
      "mask",
      "marker",
      "marker-start",
      "marker-mid",
      "marker-end",
    ],
    l = (w) =>
      window.CSS && CSS.escape
        ? CSS.escape(w)
        : w.replace(/[^a-zA-Z0-9_-]/g, "\\$&"),
    s = "http://www.w3.org/1999/xlink",
    c = (w) => {
      if (!w || !w.getAttribute) return null;
      let x =
        w.getAttribute("href") ||
        w.getAttribute("xlink:href") ||
        (typeof w.getAttributeNS == "function"
          ? w.getAttributeNS(s, "href")
          : null);
      if (x) return x;
      let A = w.attributes;
      if (!A) return null;
      for (let S = 0; S < A.length; S++) {
        let E = A[S];
        if (!E || !E.name) continue;
        if (E.name === "href") return E.value;
        let k = E.name.indexOf(":");
        if (k !== -1 && E.name.slice(k + 1) === "href") return E.value;
      }
      return null;
    },
    u = new Set(Array.from(e.querySelectorAll("[id]")).map((w) => w.id)),
    d = new Set(),
    f = !1,
    h = (w, x = null) => {
      if (!w) return;
      i.lastIndex = 0;
      let A;
      for (; (A = i.exec(w));) {
        f = !0;
        let S = (A[1] || "").trim();
        S && (u.has(S) || (d.add(S), x && !x.has(S) && x.add(S)));
      }
    },
    g = (w) => {
      let x = w.querySelectorAll("use");
      for (let S of x) {
        let E = c(S);
        if (!E || !E.startsWith("#")) continue;
        f = !0;
        let k = E.slice(1).trim();
        k && !u.has(k) && d.add(k);
      }
      let A = w.querySelectorAll(
        '*[style*="url("],*[fill^="url("], *[stroke^="url("],*[filter^="url("],*[clip-path^="url("],*[mask^="url("],*[marker^="url("],*[marker-start^="url("],*[marker-mid^="url("],*[marker-end^="url("]',
      );
      for (let S of A) {
        h(S.getAttribute("style") || "");
        for (let E of a) h(S.getAttribute(E));
      }
    };
  for (let w of o) g(w);
  if (!f) return;
  let p = e.querySelector("svg.inline-defs-container");
  p ||
    ((p = n.createElementNS("http://www.w3.org/2000/svg", "svg")),
    p.classList.add("inline-defs-container"),
    p.setAttribute("aria-hidden", "true"),
    p.setAttribute(
      "style",
      "position:absolute;width:0;height:0;overflow:hidden",
    ),
    e.insertBefore(p, e.firstChild || null));
  let m = p.querySelector("defs") || null,
    y = (w) => {
      if (!w || u.has(w)) return null;
      let x = l(w),
        A = (S) => {
          let E = r.querySelector(S);
          return E && !e.contains(E) ? E : null;
        };
      return A(`svg defs > *#${x}`) || A(`svg > symbol#${x}`) || A(`*#${x}`);
    };
  if (!d.size) return;
  let b = new Set(d),
    v = new Set();
  for (; b.size;) {
    let w = b.values().next().value;
    if ((b.delete(w), !w || u.has(w) || v.has(w))) continue;
    let x = y(w);
    if (!x) {
      v.add(w);
      continue;
    }
    m ||
      ((m = n.createElementNS("http://www.w3.org/2000/svg", "defs")),
      p.appendChild(m));
    let A = x.cloneNode(!0);
    (A.id || A.setAttribute("id", w), m.appendChild(A), v.add(w), u.add(w));
    let S = [A, ...A.querySelectorAll("*")];
    for (let E of S) {
      let k = c(E);
      if (k && k.startsWith("#")) {
        let F = k.slice(1).trim();
        F && !u.has(F) && !v.has(F) && b.add(F);
      }
      let U = E.getAttribute?.("style") || "";
      U && h(U, b);
      for (let F of a) {
        let T = E.getAttribute?.(F);
        T && h(T, b);
      }
    }
  }
}
function ef(e, t) {
  if (!e || !t) return;
  let n = e.scrollTop || 0;
  if (!n) return;
  getComputedStyle(t).position === "static" && (t.style.position = "relative");
  let r = e.getBoundingClientRect(),
    o = e.clientHeight,
    i = "data-snap-ph",
    a = document.createTreeWalker(e, NodeFilter.SHOW_ELEMENT);
  for (; a.nextNode();) {
    let l = a.currentNode,
      s = getComputedStyle(l),
      c = s.position;
    if (c !== "sticky" && c !== "-webkit-sticky") continue;
    let u = ol(s.top),
      d = ol(s.bottom);
    if (u == null && d == null) continue;
    let f = tf(l, e),
      h = nf(t, f, i);
    if (!h) continue;
    let g = l.getBoundingClientRect(),
      p = g.width,
      m = g.height,
      y = g.left - r.left;
    if (!(p > 0 && m > 0) || !Number.isFinite(y)) continue;
    let b = u != null ? u + n : n + (o - m - d);
    if (!Number.isFinite(b)) continue;
    let v = Number.parseInt(s.zIndex, 10),
      w = Number.isFinite(v),
      x = w ? Math.max(v, 1) + 1 : 2,
      A = w ? v - 1 : 0,
      S = h.cloneNode(!1);
    (S.setAttribute(i, "1"),
      (S.style.position = "sticky"),
      (S.style.left = `${y}px`),
      (S.style.top = `${b}px`),
      (S.style.width = `${p}px`),
      (S.style.height = `${m}px`),
      (S.style.visibility = "hidden"),
      (S.style.zIndex = String(A)),
      (S.style.overflow = "hidden"),
      (S.style.background = "transparent"),
      (S.style.boxShadow = "none"),
      (S.style.filter = "none"),
      h.parentElement?.insertBefore(S, h),
      (h.style.position = "absolute"),
      (h.style.left = `${y}px`),
      (h.style.top = `${b}px`),
      (h.style.bottom = "auto"),
      (h.style.zIndex = String(x)),
      (h.style.pointerEvents = "none"));
  }
}
function ol(e) {
  if (!e || e === "auto") return null;
  let t = Number.parseFloat(e);
  return Number.isFinite(t) ? t : null;
}
function tf(e, t) {
  let n = [];
  for (let r = e; r && r !== t;) {
    let o = r.parentElement;
    if (!o) break;
    (n.push(Array.prototype.indexOf.call(o.children, r)), (r = o));
  }
  return n.reverse();
}
function nf(e, t, n) {
  let r = e;
  for (let o = 0; o < t.length; o++)
    if (((r = rf(r, n)[t[o]]), !r)) return null;
  return r instanceof HTMLElement ? r : null;
}
function rf(e, t) {
  let n = [],
    r = e.children;
  for (let o = 0; o < r.length; o++) {
    let i = r[o];
    i.hasAttribute(t) || n.push(i);
  }
  return n;
}
function of(e) {
  let t = getComputedStyle(e),
    n = t.outlineStyle,
    r = t.outlineWidth,
    o = t.borderStyle,
    i = t.borderWidth,
    a = n !== "none" && parseFloat(r) > 0,
    l = o === "none" || parseFloat(i) === 0;
  a && l && (e.style.border = `${r} solid transparent`);
}
function af(e) {
  let t = [];
  try {
    let n = e.querySelectorAll("*");
    for (let r of n) {
      if (!(r instanceof HTMLElement)) continue;
      let o = r.style.contentVisibility || "",
        i = getComputedStyle(r),
        a =
          i.contentVisibility || i.getPropertyValue("content-visibility") || "";
      (a === "auto" || a === "hidden") &&
        (t.push({ el: r, original: o }),
        (r.style.contentVisibility = "visible"));
    }
    if (e instanceof HTMLElement) {
      let r = getComputedStyle(e),
        o =
          r.contentVisibility || r.getPropertyValue("content-visibility") || "";
      (o === "auto" || o === "hidden") &&
        (t.push({ el: e, original: e.style.contentVisibility || "" }),
        (e.style.contentVisibility = "visible"));
    }
  } catch {}
  return () => {
    for (let { el: n, original: r } of t)
      try {
        n.style.contentVisibility = r;
      } catch {}
  };
}
async function lf(e, t = {}) {
  let n = {
      styleMap: C.session.styleMap,
      styleCache: C.session.styleCache,
      nodeMap: C.session.nodeMap,
      options: t,
    },
    r,
    o = "",
    i = "";
  of(e);
  let a = af(e);
  try {
    Jd(e);
  } catch (c) {
    console.warn("inlineExternal defs or symbol failed:", c);
  }
  try {
    r = await bn(e, n, t);
  } catch (c) {
    throw (console.warn("deepClone failed:", c), c);
  } finally {
    a();
  }
  try {
    await Gr(e, r, n, t);
  } catch (c) {
    console.warn("inlinePseudoElements failed:", c);
  }
  await yd(r, n);
  try {
    let c = r.querySelectorAll("style[data-sd]");
    for (let u of c) ((i += u.textContent || ""), u.remove());
  } catch (c) {
    O(n, "Failed to extract shadow CSS from style[data-sd]", c);
  }
  let l = Eu(n.styleMap);
  ((o = Array.from(l.entries())
    .map(([c, u]) => `.${u}{${c}}`)
    .join("")),
    (o =
      i +
      "[data-snapdom-has-after]::after,[data-snapdom-has-before]::before{content:none!important;display:none!important}" +
      o));
  for (let [c, u] of n.styleMap.entries()) {
    if (c.tagName === "STYLE") continue;
    if (c.getRootNode && c.getRootNode() instanceof ShadowRoot) {
      c.setAttribute("style", u.replace(/;/g, "; "));
      continue;
    }
    let d = l.get(u);
    d && c.classList.add(d);
    let f = c.style?.backgroundImage,
      h = c.dataset?.snapdomHasIcon;
    (f && f !== "none" && (c.style.backgroundImage = f),
      h && ((c.style.verticalAlign = "middle"), (c.style.display = "inline")));
  }
  for (let [c, u] of n.nodeMap.entries()) {
    let d = u.scrollLeft,
      f = u.scrollTop;
    if ((d || f) && c instanceof HTMLElement) {
      ((c.style.overflow = "hidden"),
        (c.style.scrollbarWidth = "none"),
        (c.style.msOverflowStyle = "none"));
      try {
        let g = c.querySelectorAll("*");
        for (let p of g) {
          if (!(p instanceof HTMLElement)) continue;
          let m = p.style.position;
          if (m === "fixed" || m === "absolute") {
            let y = parseFloat(p.style.top) || 0,
              b = parseFloat(p.style.left) || 0;
            ((p.style.top = `${y + f}px`),
              (p.style.left = `${b + d}px`),
              m === "fixed" && (p.style.position = "absolute"));
          }
        }
      } catch {}
      let h = document.createElement("div");
      for (
        h.style.transform = `translate(${-d}px, ${-f}px)`,
          h.style.willChange = "transform",
          h.style.display = "inline-block",
          h.style.width = "100%";
        c.firstChild;
      )
        h.appendChild(c.firstChild);
      c.appendChild(h);
    }
  }
  let s =
    r instanceof HTMLElement && r.firstElementChild instanceof HTMLElement
      ? r.firstElementChild
      : r;
  if ((ef(e, s), e === n.nodeMap.get(r))) {
    let c = n.styleCache.get(e) || Se(e);
    n.styleCache.set(e, c);
    let u = du(c.transform);
    ((r.style.margin = "0"),
      (r.style.top = "auto"),
      (r.style.left = "auto"),
      (r.style.right = "auto"),
      (r.style.bottom = "auto"),
      (r.style.animation = "none"),
      (r.style.transition = "none"),
      (r.style.willChange = "auto"),
      (r.style.float = "none"),
      (r.style.clear = "none"),
      (r.style.transform = u || ""));
  }
  for (let [c, u] of n.nodeMap.entries())
    u.tagName === "PRE" &&
      ((c.style.marginTop = "0"), (c.style.marginBlockStart = "0"));
  return { clone: r, classCSS: o, styleCache: n.styleCache };
}
function sf(e) {
  return (
    e.getAttribute("href") ||
    e.getAttribute("xlink:href") ||
    (typeof e.getAttributeNS == "function"
      ? e.getAttributeNS(Rl, "href")
      : null)
  );
}
function cf(e) {
  let t = parseInt(e.dataset?.snapdomWidth || "", 10) || 0,
    n = parseInt(e.dataset?.snapdomHeight || "", 10) || 0,
    r = parseInt(e.getAttribute("width") || "", 10) || 0,
    o = parseInt(e.getAttribute("height") || "", 10) || 0,
    i = parseFloat(e.style?.width || "") || 0,
    a = parseFloat(e.style?.height || "") || 0,
    l = t || i || r || e.width || e.naturalWidth || 100,
    s = n || a || o || e.height || e.naturalHeight || 100;
  return { width: l, height: s };
}
async function uf(e, t = {}) {
  let n = Array.from(e.querySelectorAll("img")),
    r = async (a) => {
      if (!a.getAttribute("src")) {
        let f = a.currentSrc || a.src || "";
        f && a.setAttribute("src", f);
      }
      (a.removeAttribute("srcset"), a.removeAttribute("sizes"));
      let l = a.src || "";
      if (!l) return;
      let s = await re(l, { as: "dataURL", useProxy: t.useProxy });
      if (s.ok && typeof s.data == "string" && s.data.startsWith("data:")) {
        ((a.src = s.data),
          a.width || (a.width = a.naturalWidth || 100),
          a.height || (a.height = a.naturalHeight || 100));
        return;
      }
      let { width: c, height: u } = cf(a),
        { fallbackURL: d } = t || {};
      if (d)
        try {
          let f =
            typeof d == "function"
              ? await d({ width: c, height: u, src: l, element: a })
              : d;
          if (f) {
            let h = await re(f, { as: "dataURL", useProxy: t.useProxy });
            if (h?.ok && typeof h.data == "string") {
              ((a.src = h.data),
                a.width || (a.width = c),
                a.height || (a.height = u));
              return;
            }
          }
        } catch {}
      if (t.placeholders !== !1) {
        let f = document.createElement("div");
        ((f.style.cssText = [
          `width:${c}px`,
          `height:${u}px`,
          "background:#ccc",
          "display:inline-block",
          "text-align:center",
          `line-height:${u}px`,
          "color:#666",
          "font-size:12px",
          "overflow:hidden",
        ].join(";")),
          (f.textContent = "img"),
          a.replaceWith(f));
      } else {
        let f = document.createElement("div");
        ((f.style.cssText = `display:inline-block;width:${c}px;height:${u}px;visibility:hidden;`),
          a.replaceWith(f));
      }
    };
  for (let a = 0; a < n.length; a += 4) {
    let l = n.slice(a, a + 4).map(r);
    await Promise.allSettled(l);
  }
  let o = Array.from(e.querySelectorAll("image")),
    i = async (a) => {
      let l = sf(a);
      if (!l || l.startsWith("data:") || l.startsWith("blob:")) return;
      let s = await re(l, { as: "dataURL", useProxy: t.useProxy });
      s.ok &&
        typeof s.data == "string" &&
        s.data.startsWith("data:") &&
        (a.setAttribute("href", s.data),
        a.removeAttribute("xlink:href"),
        typeof a.removeAttributeNS == "function" &&
          a.removeAttributeNS(Rl, "href"));
    };
  for (let a = 0; a < o.length; a += 4) {
    let l = o.slice(a, a + 4).map(i);
    await Promise.allSettled(l);
  }
}
async function df(e, t, n, r = {}) {
  let o = [[e, t]],
    i = [
      "background-image",
      "mask",
      "mask-image",
      "-webkit-mask",
      "-webkit-mask-image",
      "mask-source",
      "mask-box-image-source",
      "mask-border-source",
      "-webkit-mask-box-image-source",
      "border-image",
      "border-image-source",
    ],
    a = [
      "mask-position",
      "mask-size",
      "mask-repeat",
      "-webkit-mask-position",
      "-webkit-mask-size",
      "-webkit-mask-repeat",
      "mask-origin",
      "mask-clip",
      "-webkit-mask-origin",
      "-webkit-mask-clip",
      "-webkit-mask-position-x",
      "-webkit-mask-position-y",
    ],
    l = [
      "background-position",
      "background-position-x",
      "background-position-y",
      "background-size",
      "background-repeat",
      "background-origin",
      "background-clip",
      "background-attachment",
      "background-blend-mode",
    ],
    s = [
      "border-image-slice",
      "border-image-width",
      "border-image-outset",
      "border-image-repeat",
    ];
  for (; o.length;) {
    let [c, u] = o.shift();
    if (!u) continue;
    let d = n.get(c) || Se(c);
    n.has(c) || n.set(c, d);
    let f = (() => {
      let p = d.getPropertyValue("border-image"),
        m = d.getPropertyValue("border-image-source");
      return (p && p !== "none") || (m && m !== "none");
    })();
    for (let p of l) {
      let m = d.getPropertyValue(p);
      m && u.style.setProperty(p, m);
    }
    for (let p of i) {
      let m = d.getPropertyValue(p);
      if (p === "background-image" && (!m || m === "none")) {
        let v = d.getPropertyValue("background");
        v &&
          /url\s*\(/.test(v) &&
          (m =
            zr(v)
              .filter((w) => /url\s*\(/.test(w))
              .join(", ") || m);
      }
      if (!m || m === "none") continue;
      let y = zr(m),
        b = await Promise.all(y.map((v) => sl(v, r)));
      b.some((v) => v && v !== "none" && !/^url\(undefined/.test(v)) &&
        u.style.setProperty(p, b.join(", "));
    }
    for (let p of a) {
      let m = d.getPropertyValue(p);
      !m || m === "initial" || u.style.setProperty(p, m);
    }
    if (f)
      for (let p of s) {
        let m = d.getPropertyValue(p);
        !m || m === "initial" || u.style.setProperty(p, m);
      }
    let h = c.shadowRoot
        ? Array.from(c.shadowRoot.children).filter((p) => p.tagName !== "STYLE")
        : Array.from(c.children),
      g = Array.from(u.children).filter(
        (p) =>
          !(
            p.dataset?.snapdomPseudo ||
            (p.tagName === "STYLE" && p.dataset?.sd)
          ),
      );
    for (let p = 0; p < Math.min(h.length, g.length); p++) o.push([h[p], g[p]]);
  }
}
function ff(e) {
  if (!e) return () => {};
  let t = [];
  function n(r) {
    let o = hf(r);
    o && t.push(o);
    for (let i of r.children || []) n(i);
  }
  return (n(e), () => t.forEach((r) => r()));
}
function hf(e) {
  if (!e) return () => {};
  let t = mf(e);
  if (t <= 0) return () => {};
  if (!yf(e)) return () => {};
  let n = getComputedStyle(e),
    r = Math.round(pf(n) * t + gf(n)),
    o = e.textContent ?? "",
    i = o;
  if (e.scrollHeight <= r + 0.5) return () => {};
  let a = 0,
    l = o.length,
    s = -1;
  for (; a <= l;) {
    let c = (a + l) >> 1;
    ((e.textContent = o.slice(0, c) + "\u2026"),
      e.scrollHeight <= r + 0.5 ? ((s = c), (a = c + 1)) : (l = c - 1));
  }
  return (
    (e.textContent = (s >= 0 ? o.slice(0, s) : "") + "\u2026"),
    () => {
      e.textContent = i;
    }
  );
}
function mf(e) {
  let t = getComputedStyle(e),
    n =
      t.getPropertyValue("-webkit-line-clamp") ||
      t.getPropertyValue("line-clamp");
  n = (n || "").trim();
  let r = parseInt(n, 10);
  return Number.isFinite(r) && r > 0 ? r : 0;
}
function pf(e) {
  let t = (e.lineHeight || "").trim(),
    n = parseFloat(e.fontSize) || 16;
  return !t || t === "normal"
    ? Math.round(n * 1.2)
    : t.endsWith("px")
      ? parseFloat(t)
      : /^\d+(\.\d+)?$/.test(t)
        ? Math.round(parseFloat(t) * n)
        : t.endsWith("%")
          ? Math.round((parseFloat(t) / 100) * n)
          : Math.round(n * 1.2);
}
function gf(e) {
  return (parseFloat(e.paddingTop) || 0) + (parseFloat(e.paddingBottom) || 0);
}
function yf(e) {
  return e.childElementCount > 0
    ? !1
    : Array.from(e.childNodes).some((t) => t.nodeType === Node.TEXT_NODE);
}
function Jr(e) {
  if (!e) return null;
  if (Array.isArray(e)) {
    let [t, n] = e;
    return typeof t == "function" ? t(n) : t;
  }
  if (typeof e == "object" && "plugin" in e) {
    let { plugin: t, options: n } = e;
    return typeof t == "function" ? t(n) : t;
  }
  return typeof e == "function" ? e() : e;
}
function wf(...e) {
  let t = e.flat();
  for (let n of t) {
    let r = Jr(n);
    r &&
      (it.some((o) => o && o.name && r.name && o.name === r.name) ||
        it.push(r));
  }
}
function Ol(e) {
  return (e && Array.isArray(e.plugins) ? e.plugins : it) || it;
}
async function Le(e, t, n) {
  let r = n,
    o = Ol(t);
  for (let i of o) {
    let a = i && typeof i[e] == "function" ? i[e] : null;
    if (!a) continue;
    let l = await a(t, r);
    typeof l < "u" && (r = l);
  }
  return r;
}
async function bf(e, t, n) {
  let r = [],
    o = Ol(t);
  for (let i of o) {
    let a = i && typeof i[e] == "function" ? i[e] : null;
    if (!a) continue;
    let l = await a(t, n);
    typeof l < "u" && r.push(l);
  }
  return r;
}
function vf(e) {
  let t = [];
  if (Array.isArray(e))
    for (let n of e) {
      let r = Jr(n);
      if (!r || !r.name) continue;
      let o = t.findIndex((i) => i && i.name === r.name);
      (o >= 0 && t.splice(o, 1), t.push(r));
    }
  for (let n of it)
    n && n.name && !t.some((r) => r.name === n.name) && t.push(n);
  return Object.freeze(t);
}
function Sf(e, t, n = !1) {
  return (!e || (e.plugins && !n) || (e.plugins = vf(t)), e);
}
function xf() {
  return it.slice();
}
function Fe(e) {
  return !!(
    !e ||
    e.startsWith("data:") ||
    e.startsWith("blob:") ||
    (/^data:image\/(gif|png|svg)/.test(e) && e.length < 200)
  );
}
function Ef(e, t) {
  return !e || !(e instanceof Element)
    ? !1
    : e.querySelector("picture")
      ? !0
      : t
        ? !!e.querySelector(
            "img[data-src], img[data-lazy-src], img[data-original], img[data-hi-res-src], img[data-srcset], img[data-lazy-srcset]",
          )
        : !1;
}
function Cf(e, t) {
  let n = e.currentSrc || "";
  if (n && !Fe(n)) return n;
  let r = t.querySelectorAll("source[srcset]"),
    o = null;
  for (let i of r) {
    let a = i.getAttribute("srcset");
    if (!a || Fe(a)) continue;
    let l = i.getAttribute("media");
    if (l)
      try {
        if (window.matchMedia(l).matches)
          return a.split(",")[0].trim().split(/\s+/)[0];
      } catch {}
    o || (o = a.split(",")[0].trim().split(/\s+/)[0]);
  }
  return o;
}
function Af(e) {
  let t = [
    e.getAttribute("data-src"),
    e.getAttribute("data-lazy-src"),
    e.getAttribute("data-original"),
    e.getAttribute("data-hi-res-src"),
  ];
  for (let r of t) if (r && !Fe(r)) return r;
  let n = e.getAttribute("data-srcset") || e.getAttribute("data-lazy-srcset");
  if (n) {
    let r = n.split(",")[0].trim().split(/\s+/)[0];
    if (r && !Fe(r)) return r;
  }
  return null;
}
function _f(e = {}) {
  let t =
    e.pictureResolver && typeof e.pictureResolver == "object"
      ? e.pictureResolver
      : {};
  return {
    timeout: t.timeout ?? 5e3,
    concurrency: t.concurrency ?? 4,
    resolveLazySrc: t.resolveLazySrc !== !1,
    silent: t.silent ?? !1,
    useProxy: typeof e.useProxy == "string" ? e.useProxy : "",
  };
}
async function Mf(e, t = {}) {
  if (!e || !(e instanceof Element) || t.resolvePicturePlaceholders === !1)
    return null;
  let {
    timeout: n,
    concurrency: r,
    resolveLazySrc: o,
    silent: i,
    useProxy: a,
  } = _f(t);
  if (!Ef(e, o)) return null;
  let l = [],
    s = [];
  async function c(f) {
    let h = new AbortController(),
      g = setTimeout(() => h.abort(), n);
    try {
      let p = await fetch(f, { credentials: "include", signal: h.signal });
      if (!p.ok && a) {
        let y = a.includes("{url}")
          ? a.replace("{url}", encodeURIComponent(f))
          : a.endsWith("?")
            ? `${a}${encodeURIComponent(f)}`
            : `${a}${a.includes("?") ? "&" : "?"}url=${encodeURIComponent(f)}`;
        p = await fetch(y, { signal: h.signal });
      }
      if (!p.ok) return null;
      let m = await p.blob();
      return await new Promise((y, b) => {
        let v = new FileReader();
        ((v.onload = () => y(v.result)), (v.onerror = b), v.readAsDataURL(m));
      });
    } catch {
      return null;
    } finally {
      clearTimeout(g);
    }
  }
  async function u(f) {
    for (let h = 0; h < f.length; h += r) {
      let g = f.slice(h, h + r);
      await Promise.allSettled(g.map((p) => p()));
    }
  }
  let d = e.querySelectorAll("picture");
  for (let f of d) {
    let h = f.querySelector("img");
    if (!h) continue;
    let g = h.getAttribute("src") || "";
    if (!Fe(g)) continue;
    let p = Cf(h, f);
    p &&
      s.push(async () => {
        let m = await c(p);
        if (!m) {
          i ||
            console.warn(
              `[snapdom:picture-resolver] Failed to fetch: ${p.slice(0, 60)}`,
            );
          return;
        }
        let y = h.getAttribute("src"),
          b = h.getAttribute("srcset"),
          v = h.getAttribute("sizes"),
          w = [];
        ((h.src = m),
          h.setAttribute("src", m),
          h.removeAttribute("srcset"),
          h.removeAttribute("sizes"));
        let x = f.querySelectorAll("source");
        for (let A of x)
          (w.push({ el: A, parent: A.parentElement, next: A.nextSibling }),
            A.remove());
        l.push(() => {
          (y !== null ? h.setAttribute("src", y) : h.removeAttribute("src"),
            b !== null && h.setAttribute("srcset", b),
            v !== null && h.setAttribute("sizes", v));
          for (let { el: A, parent: S, next: E } of w)
            S && S.insertBefore(A, E);
        });
      });
  }
  if (o) {
    let f = e.querySelectorAll("img");
    for (let h of f) {
      if (h.closest("picture") && Fe(h.getAttribute("src") || "")) continue;
      let g = h.getAttribute("src") || "",
        p = Af(h);
      p &&
        Fe(g) &&
        s.push(async () => {
          let m = await c(p);
          if (!m) return;
          let y = h.getAttribute("src");
          ((h.src = m),
            h.setAttribute("src", m),
            h.removeAttribute("srcset"),
            h.removeAttribute("sizes"),
            l.push(() => {
              y !== null ? h.setAttribute("src", y) : h.removeAttribute("src");
            }));
        });
    }
  }
  return s.length === 0
    ? null
    : (await u(s),
      async function () {
        for (let f of l)
          try {
            f();
          } catch {}
      });
}
function Lf(e, t, n = {}) {
  if (!e || !t || !t.style) return;
  let r = getComputedStyle(e);
  try {
    t.style.boxShadow = "none";
  } catch (i) {
    O(n, "stripRootShadows boxShadow", i);
  }
  try {
    t.style.textShadow = "none";
  } catch (i) {
    O(n, "stripRootShadows textShadow", i);
  }
  try {
    t.style.outline = "none";
  } catch (i) {
    O(n, "stripRootShadows outline", i);
  }
  let o = (r.filter || "")
    .replace(/\bblur\([^()]*\)\s*/gi, "")
    .replace(/\bdrop-shadow\([^()]*\)\s*/gi, "")
    .trim()
    .replace(/\s+/g, " ");
  try {
    t.style.filter = o.length ? o : "none";
  } catch (i) {
    O(n, "stripRootShadows filter", i);
  }
}
function kf(e) {
  let t = document.createTreeWalker(e, NodeFilter.SHOW_COMMENT),
    n = [];
  for (; t.nextNode();) n.push(t.currentNode);
  for (let r of n) r.remove();
}
function Tf(e, t = {}) {
  let { stripFrameworkDirectives: n = !0 } = t,
    r = new Set(["xml", "xlink"]),
    o = document.createTreeWalker(e, NodeFilter.SHOW_ELEMENT);
  for (; o.nextNode();) {
    let i = o.currentNode;
    for (let a of Array.from(i.attributes)) {
      let l = a.name;
      if (l.includes("@")) {
        i.removeAttribute(l);
        continue;
      }
      if (l.includes(":")) {
        let s = l.split(":", 1)[0];
        if (!r.has(s)) {
          i.removeAttribute(l);
          continue;
        }
      }
      if (
        n &&
        (l.startsWith("x-") ||
          l.startsWith("v-") ||
          l.startsWith(":") ||
          l.startsWith("on:") ||
          l.startsWith("bind:") ||
          l.startsWith("let:") ||
          l.startsWith("class:"))
      ) {
        i.removeAttribute(l);
        continue;
      }
    }
  }
}
function $f(e, t = {}) {
  e && (Tf(e, t), kf(e));
}
function Rf(e) {
  try {
    let t = e.getAttribute?.("style") || "";
    return /\b(height|width|block-size|inline-size)\s*:/.test(t);
  } catch {
    return !1;
  }
}
function Of(e) {
  return (
    e instanceof HTMLImageElement ||
    e instanceof HTMLCanvasElement ||
    e instanceof HTMLVideoElement ||
    e instanceof HTMLIFrameElement ||
    e instanceof SVGElement ||
    e instanceof HTMLObjectElement ||
    e instanceof HTMLEmbedElement
  );
}
function If(e, t) {
  if (!(e instanceof Element) || Rf(e) || Of(e)) return !1;
  let n = t.position;
  if (n === "absolute" || n === "fixed" || n === "sticky") return !1;
  let r = t.display || "";
  return !(
    r.includes("flex") ||
    r.includes("grid") ||
    r.startsWith("table") ||
    (t.transform && t.transform !== "none")
  );
}
function Nf(e, t, n = new Map()) {
  function r(o, i) {
    if (!(o instanceof Element) || !(i instanceof Element)) return;
    let a = o.childElementCount > i.childElementCount,
      l = n.get(o) || getComputedStyle(o);
    if ((n.has(o) || n.set(o, l), a && If(o, l))) {
      (i.style.height || (i.style.height = "auto"),
        i.style.width || (i.style.width = "auto"),
        i.style.removeProperty("block-size"),
        i.style.removeProperty("inline-size"),
        i.style.minHeight || (i.style.minHeight = "0"),
        i.style.minWidth || (i.style.minWidth = "0"),
        i.style.maxHeight || (i.style.maxHeight = "none"),
        i.style.maxWidth || (i.style.maxWidth = "none"));
      let u = l.overflowY || l.overflowBlock || "visible",
        d = l.overflowX || l.overflowInline || "visible";
      (u !== "visible" || d !== "visible") && (i.style.overflow = "visible");
    }
    let s = Array.from(o.children),
      c = Array.from(i.children);
    for (let u = 0; u < Math.min(s.length, c.length); u++) r(s[u], c[u]);
  }
  r(e, t);
}
function Pf(e) {
  let t = getComputedStyle(e);
  return !(
    t.display === "none" ||
    t.position === "absolute" ||
    t.position === "fixed"
  );
}
function Ff(e, t) {
  if (!(e instanceof Element)) return !1;
  if (
    e.getAttribute("data-capture") === "exclude" &&
    t?.excludeMode === "remove"
  )
    return !0;
  if (Array.isArray(t?.exclude))
    for (let n of t.exclude)
      try {
        if (e.matches(n)) return t.excludeMode === "remove";
      } catch (r) {
        O(t, "exclude selector match failed", r);
      }
  return !1;
}
function zf(e, t) {
  let n = getComputedStyle(e),
    r = e.getBoundingClientRect(),
    o = 1 / 0,
    i = -1 / 0,
    a = !1,
    l = Array.from(e.children);
  for (let h of l) {
    if (Ff(h, t) || !Pf(h)) continue;
    let g = h.getBoundingClientRect(),
      p = g.top - r.top,
      m = g.bottom - r.top;
    m <= p || (p < o && (o = p), m > i && (i = m), (a = !0));
  }
  let s = a ? Math.max(0, i - o) : 0,
    c = parseFloat(n.borderTopWidth) || 0,
    u = parseFloat(n.borderBottomWidth) || 0,
    d = parseFloat(n.paddingTop) || 0,
    f = parseFloat(n.paddingBottom) || 0;
  return c + u + d + f + s;
}
function jr(e, t = new Set()) {
  let n = "";
  if (!e) return n;
  for (let r = 0; r < e.length; r++) {
    let o = e[r];
    try {
      if (o.type === CSSRule.IMPORT_RULE && o.styleSheet) {
        n += jr(o.styleSheet.cssRules, t);
        continue;
      }
      if (o.type === CSSRule.MEDIA_RULE && o.cssRules) {
        let i = jr(o.cssRules, t);
        i && (n += `@media ${o.conditionText}{${i}}`);
        continue;
      }
      if (o.type === CSSRule.STYLE_RULE) {
        let i = o.selectorText || "";
        if (Df.test(i)) {
          let a = o.cssText;
          a && !t.has(a) && (t.add(a), (n += a));
        }
      }
    } catch {}
  }
  return n;
}
function Hf(e) {
  if (!e || !e.styleSheets) return "";
  let t = new Set(),
    n = "";
  for (let r of Array.from(e.styleSheets))
    try {
      let o = r.cssRules;
      o && (n += jr(o, t));
    } catch {}
  return n;
}
function Wf(e) {
  let t = e.boxShadow || "";
  if (!t || t === "none") return { top: 0, right: 0, bottom: 0, left: 0 };
  let n = t.split(/\),(?=(?:[^()]*\([^()]*\))*[^()]*$)/).map((l) => l.trim()),
    r = 0,
    o = 0,
    i = 0,
    a = 0;
  for (let l of n) {
    let s = l.match(/-?\d+(\.\d+)?px/g)?.map((p) => parseFloat(p)) || [];
    if (s.length < 2) continue;
    let [c, u, d = 0, f = 0] = s,
      h = Math.abs(c) + d + f,
      g = Math.abs(u) + d + f;
    ((o = Math.max(o, h + Math.max(c, 0))),
      (a = Math.max(a, h + Math.max(-c, 0))),
      (i = Math.max(i, g + Math.max(u, 0))),
      (r = Math.max(r, g + Math.max(-u, 0))));
  }
  return {
    top: Math.ceil(r),
    right: Math.ceil(o),
    bottom: Math.ceil(i),
    left: Math.ceil(a),
  };
}
function Bf(e) {
  let t = (e.filter || "").match(/blur\(\s*([0-9.]+)px\s*\)/),
    n = t ? Math.ceil(parseFloat(t[1]) || 0) : 0;
  return { top: n, right: n, bottom: n, left: n };
}
function qf(e) {
  if ((e.outlineStyle || "none") === "none")
    return { top: 0, right: 0, bottom: 0, left: 0 };
  let t = Math.ceil(parseFloat(e.outlineWidth || "0") || 0),
    n = parseFloat(e.outlineOffset || "0") || 0,
    r = t + Math.max(0, Math.ceil(n));
  return { top: r, right: r, bottom: r, left: r };
}
function Uf(e) {
  let t = `${e.filter || ""} ${e.webkitFilter || ""}`.trim();
  if (!t || t === "none")
    return { bleed: { top: 0, right: 0, bottom: 0, left: 0 }, has: !1 };
  let n = t.match(/drop-shadow\((?:[^()]|\([^()]*\))*\)/gi) || [],
    r = 0,
    o = 0,
    i = 0,
    a = 0,
    l = !1;
  for (let s of n) {
    l = !0;
    let c = s.match(/-?\d+(?:\.\d+)?px/gi)?.map((p) => parseFloat(p)) || [],
      [u = 0, d = 0, f = 0] = c,
      h = Math.abs(u) + f,
      g = Math.abs(d) + f;
    ((o = Math.max(o, h + Math.max(u, 0))),
      (a = Math.max(a, h + Math.max(-u, 0))),
      (i = Math.max(i, g + Math.max(d, 0))),
      (r = Math.max(r, g + Math.max(-d, 0))));
  }
  return {
    bleed: { top: M(r), right: M(o), bottom: M(i), left: M(a) },
    has: l,
  };
}
function Vf(e, t) {
  if (!e || !t || !t.style) return null;
  let n = getComputedStyle(e);
  try {
    t.style.transformOrigin = "0 0";
  } catch {}
  try {
    ("translate" in t.style && (t.style.translate = "none"),
      "rotate" in t.style && (t.style.rotate = "none"));
  } catch {}
  let r = n.transform || "none";
  if (!r || r === "none")
    try {
      let l = Il(e);
      if (l.a === 1 && l.b === 0 && l.c === 0 && l.d === 1)
        return ((t.style.transform = "none"), { a: 1, b: 0, c: 0, d: 1 });
    } catch {}
  function o(l, s, c, u) {
    let d = Math.sqrt(l * l + s * s) || 0,
      f = 0,
      h = 0;
    if (d > 0) {
      let g = l / d,
        p = s / d;
      f = g * c + p * u;
      let m = c - g * f,
        y = u - p * f;
      ((h = Math.sqrt(m * m + y * y) || 0), h > 0 ? (f = f / h) : (f = 0));
    }
    return { a: d, b: 0, c: f * h, d: h };
  }
  let i = r.match(/^matrix\(\s*([^)]+)\)$/i);
  if (i) {
    let l = i[1].split(",").map((s) => parseFloat(s.trim()));
    if (l.length === 6 && l.every(Number.isFinite)) {
      let [s, c, u, d] = l,
        f = o(s, c, u, d);
      try {
        t.style.transform = `matrix(${f.a}, ${f.b}, ${f.c}, ${f.d}, 0, 0)`;
      } catch {}
      return f;
    }
  }
  let a = r.match(/^matrix3d\(\s*([^)]+)\)$/i);
  if (a) {
    let l = a[1].split(",").map((s) => parseFloat(s.trim()));
    if (l.length === 16 && l.every(Number.isFinite)) {
      let s = l[0],
        c = l[1],
        u = l[4],
        d = l[5],
        f = o(s, c, u, d);
      try {
        t.style.transform = `matrix(${f.a}, ${f.b}, ${f.c}, ${f.d}, 0, 0)`;
      } catch {}
      return f;
    }
  }
  try {
    let l = new DOMMatrix(r),
      s = o(l.a, l.b, l.c, l.d);
    try {
      t.style.transform = `matrix(${s.a}, ${s.b}, ${s.c}, ${s.d}, 0, 0)`;
    } catch {}
    return s;
  } catch {
    return null;
  }
}
function il(e, t, n, r, o) {
  let i = n.a,
    a = n.b,
    l = n.c,
    s = n.d,
    c = n.e || 0,
    u = n.f || 0;
  function d(y, b) {
    let v = y - r,
      w = b - o,
      x = i * v + l * w,
      A = a * v + s * w;
    return ((x += r + c), (A += o + u), [x, A]);
  }
  let f = [d(0, 0), d(e, 0), d(0, t), d(e, t)],
    h = 1 / 0,
    g = 1 / 0,
    p = -1 / 0,
    m = -1 / 0;
  for (let [y, b] of f)
    (y < h && (h = y), b < g && (g = b), y > p && (p = y), b > m && (m = b));
  return { minX: h, minY: g, maxX: p, maxY: m, width: p - h, height: m - g };
}
function Gf(e, t, n) {
  let r = (e.transformOrigin || "0 0").trim().split(/\s+/),
    [o, i] = [r[0] || "0", r[1] || "0"],
    a = (l, s) => {
      let c = l.toLowerCase();
      return c === "left" || c === "top"
        ? 0
        : c === "center"
          ? s / 2
          : c === "right" || c === "bottom"
            ? s
            : c.endsWith("px")
              ? parseFloat(c) || 0
              : c.endsWith("%")
                ? ((parseFloat(c) || 0) * s) / 100
                : (/^-?\d+(\.\d+)?$/.test(c) && parseFloat(c)) || 0;
    };
  return { ox: a(o, t), oy: a(i, n) };
}
function jf(e) {
  let t = { rotate: "0deg", scale: null, translate: null },
    n = typeof e.computedStyleMap == "function" ? e.computedStyleMap() : null;
  if (n) {
    let o = (s) => {
        try {
          return (typeof n.has == "function" && !n.has(s)) ||
            typeof n.get != "function"
            ? null
            : n.get(s);
        } catch {
          return null;
        }
      },
      i = o("rotate");
    if (i)
      if (i.angle) {
        let s = i.angle;
        t.rotate =
          s.unit === "rad"
            ? (s.value * 180) / Math.PI + "deg"
            : s.value + s.unit;
      } else
        i.unit
          ? (t.rotate =
              i.unit === "rad"
                ? (i.value * 180) / Math.PI + "deg"
                : i.value + i.unit)
          : (t.rotate = String(i));
    else {
      let s = getComputedStyle(e);
      t.rotate = s.rotate && s.rotate !== "none" ? s.rotate : "0deg";
    }
    let a = o("scale");
    if (a) {
      let s =
          "x" in a && a.x?.value != null
            ? a.x.value
            : Array.isArray(a)
              ? a[0]?.value
              : Number(a) || 1,
        c =
          "y" in a && a.y?.value != null
            ? a.y.value
            : Array.isArray(a)
              ? a[1]?.value
              : s;
      t.scale = `${s} ${c}`;
    } else {
      let s = getComputedStyle(e);
      t.scale = s.scale && s.scale !== "none" ? s.scale : null;
    }
    let l = o("translate");
    if (l) {
      let s =
          "x" in l && "value" in l.x
            ? l.x.value
            : Array.isArray(l)
              ? l[0]?.value
              : 0,
        c =
          "y" in l && "value" in l.y
            ? l.y.value
            : Array.isArray(l)
              ? l[1]?.value
              : 0,
        u = "x" in l && l.x?.unit ? l.x.unit : "px",
        d = "y" in l && l.y?.unit ? l.y.unit : "px";
      t.translate = `${s}${u} ${c}${d}`;
    } else {
      let s = getComputedStyle(e);
      t.translate = s.translate && s.translate !== "none" ? s.translate : null;
    }
    return t;
  }
  let r = getComputedStyle(e);
  return (
    (t.rotate = r.rotate && r.rotate !== "none" ? r.rotate : "0deg"),
    (t.scale = r.scale && r.scale !== "none" ? r.scale : null),
    (t.translate = r.translate && r.translate !== "none" ? r.translate : null),
    t
  );
}
function Xf() {
  if (Nr) return Nr;
  let e = document.createElement("div");
  return (
    (e.id = "snapdom-measure-slot"),
    e.setAttribute("aria-hidden", "true"),
    Object.assign(e.style, {
      position: "absolute",
      left: "-99999px",
      top: "0px",
      width: "0px",
      height: "0px",
      overflow: "hidden",
      opacity: "0",
      pointerEvents: "none",
      contain: "size layout style",
    }),
    document.documentElement.appendChild(e),
    (Nr = e),
    e
  );
}
function Yf(e) {
  let t = Xf(),
    n = document.createElement("div");
  ((n.style.transformOrigin = "0 0"),
    e.baseTransform && (n.style.transform = e.baseTransform),
    e.rotate && (n.style.rotate = e.rotate),
    e.scale && (n.style.scale = e.scale),
    e.translate && (n.style.translate = e.translate),
    t.appendChild(n));
  let r = Il(n);
  return (t.removeChild(n), r);
}
function Zf(e) {
  let t = getComputedStyle(e),
    n = t.transform || "none";
  if (
    n !== "none" &&
    !/^matrix\(\s*1\s*,\s*0\s*,\s*0\s*,\s*1\s*,\s*0\s*,\s*0\s*\)$/i.test(n)
  )
    return !0;
  let r = t.rotate && t.rotate !== "none" && t.rotate !== "0deg",
    o = t.scale && t.scale !== "none" && t.scale !== "1",
    i = t.translate && t.translate !== "none" && t.translate !== "0px 0px";
  return !!(r || o || i);
}
function Il(e) {
  let t = getComputedStyle(e).transform;
  if (!t || t === "none") return new DOMMatrix();
  try {
    return new DOMMatrix(t);
  } catch {
    return new WebKitCSSMatrix(t);
  }
}
function Kf(e) {
  if (Array.isArray(e.plugins)) {
    for (let t of e.plugins) if (Jr(t)?.name === "picture-resolver") return !0;
  }
  return xf().some((t) => t?.name === "picture-resolver");
}
async function Nl(e, t) {
  if (!e) throw new Error("Element cannot be null or undefined");
  uu(t.cache);
  let n = t.fast,
    r = t.outerTransforms !== !1,
    o = !!t.outerShadows,
    i = { element: e, options: t, plugins: t.plugins },
    a,
    l,
    s,
    c = "",
    u = "",
    d,
    f,
    h = null;
  await Le("beforeSnap", i);
  let g = null;
  (t.resolvePicturePlaceholders !== !1 &&
    !Kf(t) &&
    (g = await Mf(i.element, i.options)),
    await Le("beforeClone", i));
  let p = ff(i.element);
  try {
    (({
      clone: a,
      classCSS: l,
      styleCache: s,
    } = await lf(i.element, i.options)),
      !r && a && (h = Vf(i.element, a)),
      !o && a && Lf(i.element, a, i.options));
  } finally {
    p();
  }
  if (
    ((i = { clone: a, classCSS: l, styleCache: s, ...i }),
    await Le("afterClone", i),
    g && (await g()),
    $f(i.clone),
    i.options?.excludeMode === "remove")
  )
    try {
      Nf(i.element, i.clone, i.styleCache);
    } catch (w) {
      console.warn("[snapdom] shrink pass failed:", w);
    }
  try {
    await Md(i.clone, i.element);
  } catch {}
  (await new Promise((w) => {
    rt(
      async () => {
        (await uf(i.clone, i.options), w());
      },
      { fast: n },
    );
  }),
    await new Promise((w) => {
      rt(
        async () => {
          (await df(i.element, i.clone, i.styleCache, i.options), w());
        },
        { fast: n },
      );
    }),
    t.embedFonts &&
      (await new Promise((w) => {
        rt(
          async () => {
            let x = kl(i.element),
              A = Ud(i.element);
            if (Pe()) {
              let S = new Set(
                Array.from(x)
                  .map((E) => String(E).split("__")[0])
                  .filter(Boolean),
              );
              await Tl(S, 1);
            }
            ((c = await qd({
              required: x,
              usedCodepoints: A,
              preCached: !1,
              exclude: i.options.excludeFonts,
              useProxy: i.options.useProxy,
              fontStylesheetDomains: i.options.fontStylesheetDomains,
            })),
              w());
          },
          { fast: n },
        );
      })));
  let m = Su(i.clone).sort(),
    y = m.join(",");
  C.baseStyle.has(y)
    ? (u = C.baseStyle.get(y))
    : await new Promise((w) => {
        rt(
          () => {
            ((u = xu(m)), C.baseStyle.set(y, u), w());
          },
          { fast: n },
        );
      });
  let b = Hf(i.element?.ownerDocument || document);
  ((i = { fontsCSS: c, baseCSS: u, scrollbarCSS: b, ...i }),
    await Le("beforeRender", i),
    await new Promise((w) => {
      rt(
        () => {
          let x = Se(i.element),
            A = i.element.getBoundingClientRect(),
            S = Math.max(
              1,
              M(i.element.offsetWidth || parseFloat(x.width) || A.width || 1),
            ),
            E = Math.max(
              1,
              M(
                i.element.offsetHeight || parseFloat(x.height) || A.height || 1,
              ),
            ),
            k = i.element.ownerDocument || document;
          if (i.element === k.body || i.element === k.documentElement) {
            let X = Math.max(
                i.element.scrollHeight || 0,
                k.documentElement?.scrollHeight || 0,
                k.body?.scrollHeight || 0,
              ),
              Z = Math.max(
                i.element.scrollWidth || 0,
                k.documentElement?.scrollWidth || 0,
                k.body?.scrollWidth || 0,
              );
            (X > 0 && (E = Math.max(E, M(X))),
              Z > 0 && (S = Math.max(S, M(Z))));
            try {
              let fe =
                  (i.scrollbarCSS || "").length +
                  (i.baseCSS || "").length +
                  (i.fontsCSS || "").length +
                  (i.classCSS || "").length,
                he = C.measureHints.get(i.element);
              if (he && he.cssLen === fe && he.w0 === S)
                (he.csh > 0 && (E = Math.max(E, M(he.csh))),
                  he.csw > 0 && (S = Math.max(S, M(he.csw))));
              else {
                let me = k.createElement("div");
                me.style.cssText =
                  "position:absolute!important;left:-9999px!important;top:0!important;width:" +
                  S +
                  "px!important;overflow:visible!important;visibility:hidden!important;";
                let It = k.createElement("style");
                ((It.textContent =
                  (i.scrollbarCSS || "") +
                  i.baseCSS +
                  i.fontsCSS +
                  "svg{overflow:visible;} foreignObject{overflow:visible;}" +
                  i.classCSS),
                  me.appendChild(It),
                  me.appendChild(i.clone.cloneNode(!0)),
                  k.body.appendChild(me));
                let Ce = me.scrollHeight,
                  kn = me.scrollWidth;
                (k.body.removeChild(me),
                  C.measureHints.set(i.element, {
                    cssLen: fe,
                    w0: S,
                    csh: Ce,
                    csw: kn,
                  }),
                  Ce > 0 && (E = Math.max(E, M(Ce))),
                  kn > 0 && (S = Math.max(S, M(kn))));
              }
            } catch {}
          }
          if (i.options?.excludeMode === "remove") {
            let X = zf(i.element, i.options);
            Number.isFinite(X) &&
              X > 0 &&
              (E = Math.max(1, Math.min(E, M(X + 1))));
          }
          let U = (X, Z = NaN) => {
              let fe = typeof X == "string" ? parseFloat(X) : X;
              return Number.isFinite(fe) ? fe : Z;
            },
            F = U(i.options.width),
            T = U(i.options.height),
            L = S,
            z = E,
            Y = Number.isFinite(F),
            ie = Number.isFinite(T),
            $ = E > 0 ? S / E : 1;
          Y && ie
            ? ((L = Math.max(1, M(F))), (z = Math.max(1, M(T))))
            : Y
              ? ((L = Math.max(1, M(F))), (z = Math.max(1, M(L / ($ || 1)))))
              : ie
                ? ((z = Math.max(1, M(T))), (L = Math.max(1, M(z * ($ || 1)))))
                : ((L = S), (z = E));
          let R = 0,
            q = 0,
            W = S,
            ue = E;
          if (!r && h && Number.isFinite(h.a)) {
            let X = {
                a: h.a,
                b: h.b || 0,
                c: h.c || 0,
                d: h.d || 1,
                e: 0,
                f: 0,
              },
              Z = il(S, E, X, 0, 0);
            ((R = M(Z.minX)),
              (q = M(Z.minY)),
              (W = M(Z.maxX)),
              (ue = M(Z.maxY)));
          } else if (r && al(i.element)) {
            let X = x.transform && x.transform !== "none" ? x.transform : "",
              Z = jf(i.element),
              fe = Yf({
                baseTransform: X,
                rotate: Z.rotate || "0deg",
                scale: Z.scale,
                translate: Z.translate,
              }),
              { ox: he, oy: me } = Gf(x, S, E),
              It = fe.is2D ? fe : new DOMMatrix(fe.toString()),
              Ce = il(S, E, It, he, me);
            ((R = M(Ce.minX)),
              (q = M(Ce.minY)),
              (W = M(Ce.maxX)),
              (ue = M(Ce.maxY)));
          }
          let de = Wf(x),
            De = Bf(x),
            He = qf(x),
            ke = Uf(x),
            Te = o
              ? {
                  top: M(de.top + De.top + He.top + ke.bleed.top),
                  right: M(de.right + De.right + He.right + ke.bleed.right),
                  bottom: M(
                    de.bottom + De.bottom + He.bottom + ke.bleed.bottom,
                  ),
                  left: M(de.left + De.left + He.left + ke.bleed.left),
                }
              : { top: 0, right: 0, bottom: 0, left: 0 };
          ((R = M(R - Te.left)),
            (q = M(q - Te.top)),
            (W = M(W + Te.right)),
            (ue = M(ue + Te.bottom)));
          let eo = Math.max(1, M(W - R)),
            to = Math.max(1, M(ue - q)),
            Vl = Y || ie ? M(L / S) : 1,
            Gl = ie || Y ? M(z / E) : 1,
            jl = Math.max(1, M(eo * Vl)),
            Xl = Math.max(1, M(to * Gl)),
            no = "http://www.w3.org/2000/svg",
            Yl = Pe() && al(i.element) ? 1 : 0,
            xe = M(Yl + (r ? 0 : 1)),
            Ee = document.createElementNS(no, "foreignObject"),
            Zl = M(R),
            Kl = M(q);
          (Ee.setAttribute("x", String(M(-(Zl - xe)))),
            Ee.setAttribute("y", String(M(-(Kl - xe)))),
            Ee.setAttribute("width", String(M(S + xe * 2))),
            Ee.setAttribute("height", String(M(E + xe * 2))),
            (Ee.style.overflow = "visible"));
          let ro = document.createElement("style"),
            Ql =
              'svg{overflow:visible;} foreignObject{overflow:visible;} foreignObject *{min-width:0;} foreignObject pre,foreignObject [style*="white-space"]{white-space:inherit;}';
          ((ro.textContent =
            (i.scrollbarCSS || "") + i.baseCSS + i.fontsCSS + Ql + i.classCSS),
            Ee.appendChild(ro));
          let Ot = document.createElement("div");
          (Ot.setAttribute("xmlns", "http://www.w3.org/1999/xhtml"),
            (Ot.style.cssText = `all:initial;box-sizing:border-box;display:block;overflow:visible;width:${M(S)}px;height:${M(E)}px`),
            Ot.appendChild(i.clone),
            Ee.appendChild(Ot));
          let Jl = new XMLSerializer().serializeToString(Ee),
            Mn = M(eo + xe * 2),
            Ln = M(to + xe * 2),
            oo = Y || ie;
          t.meta = { w0: S, h0: E, vbW: Mn, vbH: Ln, targetW: L, targetH: z };
          let es = Pe() && oo ? Mn : M(jl + xe * 2),
            ts = Pe() && oo ? Ln : M(Xl + xe * 2),
            ns = parseFloat(Se(k.documentElement)?.fontSize) || 16;
          ((f =
            `<svg xmlns="${no}" width="${es}" height="${ts}" viewBox="0 0 ${Mn} ${Ln}" font-size="${ns}px">` +
            Jl +
            "</svg>"),
            (d = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(f)}`),
            (i = { svgString: f, dataURL: d, ...i }),
            w());
        },
        { fast: n },
      );
    }),
    await Le("afterRender", i));
  let v = document.getElementById("snapdom-sandbox");
  return (v && v.style.position === "absolute" && v.remove(), i.dataURL);
}
function al(e) {
  return Zf(e);
}
function Qf(e = {}) {
  let t = e.format ?? "png";
  t === "jpg" && (t = "jpeg");
  let n = cu(e.cache);
  return {
    debug: e.debug ?? !1,
    fast: e.fast ?? !0,
    scale: e.scale ?? 1,
    exclude: e.exclude ?? [],
    excludeMode: e.excludeMode ?? "hide",
    filter: e.filter ?? null,
    filterMode: e.filterMode ?? "hide",
    placeholders: e.placeholders !== !1,
    embedFonts: e.embedFonts ?? !1,
    iconFonts: Array.isArray(e.iconFonts)
      ? e.iconFonts
      : e.iconFonts
        ? [e.iconFonts]
        : [],
    localFonts: Array.isArray(e.localFonts) ? e.localFonts : [],
    excludeFonts: e.excludeFonts ?? void 0,
    fontStylesheetDomains: Array.isArray(e.fontStylesheetDomains)
      ? e.fontStylesheetDomains
      : [],
    fallbackURL: e.fallbackURL ?? void 0,
    cache: n,
    useProxy: typeof e.useProxy == "string" ? e.useProxy : "",
    width: e.width ?? null,
    height: e.height ?? null,
    format: t,
    type: e.type ?? "svg",
    quality: e.quality ?? 0.92,
    dpr: e.dpr ?? (window.devicePixelRatio || 1),
    backgroundColor:
      e.backgroundColor ?? (["jpeg", "webp"].includes(t) ? "#ffffff" : null),
    filename: e.filename ?? "snapDOM",
    outerTransforms: e.outerTransforms ?? !0,
    outerShadows: e.outerShadows ?? !1,
    safariWarmupAttempts: Math.min(
      3,
      Math.max(1, (e.safariWarmupAttempts ?? 3) | 0),
    ),
    excludeStyleProps: e.excludeStyleProps ?? null,
    resolvePicturePlaceholders: e.resolvePicturePlaceholders !== !1,
    pictureResolver:
      e.pictureResolver && typeof e.pictureResolver == "object"
        ? e.pictureResolver
        : {},
  };
}
function Jf(...e) {
  return (wf(...e), I);
}
async function th(e, t) {
  if (!e) throw new Error("Element cannot be null or undefined");
  let n = Qf(t);
  if ((Sf(n, t && t.plugins), Pe() && (n.embedFonts === !0 || rh(e)))) {
    if (n.embedFonts)
      try {
        let o = kl(e),
          i = new Set(
            [...o].map((a) => String(a).split("__")[0]).filter(Boolean),
          );
        await Tl(i, 1);
      } catch {}
    let r = n.safariWarmupAttempts ?? 3;
    for (let o = 0; o < r; o++)
      try {
        await nh(e, t);
      } catch {}
  }
  return (
    n.iconFonts && n.iconFonts.length > 0 && vd(n.iconFonts),
    n.snap ||
      (n.snap = {
        toPng: (r, o) => I.toPng(r, o),
        toSvg: (r, o) => I.toSvg(r, o),
      }),
    I.capture(e, n, Pl)
  );
}
async function nh(e, t) {
  if (ll) return;
  let n = { ...t, fast: !0, embedFonts: !0, scale: 0.2 },
    r;
  try {
    r = await Nl(e, n);
  } catch (o) {
    O(t, "safariWarmup pre-capture failed", o);
  }
  (await new Promise((o) =>
    requestAnimationFrame(() => requestAnimationFrame(o)),
  ),
    r &&
      (await new Promise((o) => {
        let i = new Image();
        try {
          ((i.decoding = "sync"), (i.loading = "eager"));
        } catch (a) {
          O(t, "safariWarmup img hints failed", a);
        }
        ((i.style.cssText =
          "position:fixed;left:0px;top:0px;width:10px;height:10px;opacity:0.01;pointer-events:none;"),
          (i.src = r),
          document.body.appendChild(i),
          (async () => {
            try {
              typeof i.decode == "function" && (await i.decode());
            } catch (l) {
              O(t, "safariWarmup img.decode failed", l);
            }
            let a = performance.now();
            for (
              ;
              !(i.complete && i.naturalWidth > 0) &&
              performance.now() - a < 900;
            )
              await new Promise((l) => setTimeout(l, 200));
            await new Promise((l) => requestAnimationFrame(l));
            try {
              let l = document.createElement("canvas");
              ((l.width = Math.max(1, i.naturalWidth || 10)),
                (l.height = Math.max(1, i.naturalHeight || 10)));
              let s = l.getContext("2d");
              s && s.drawImage(i, 0, 0);
            } catch {}
            await new Promise((l) => requestAnimationFrame(l));
            try {
              i.remove();
            } catch (l) {
              O(t, "safariWarmup img.remove failed", l);
            }
            o();
          })());
      })),
    e.querySelectorAll("canvas").forEach((o) => {
      try {
        let i = o.getContext("2d", { willReadFrequently: !0 });
        i && i.getImageData(0, 0, 1, 1);
      } catch (i) {
        O(t, "safariWarmup canvas poke failed", i);
      }
    }),
    (ll = !0));
}
function rh(e) {
  let t = document.createTreeWalker(e, NodeFilter.SHOW_ELEMENT);
  for (; t.nextNode();) {
    let n = t.currentNode,
      r = getComputedStyle(n),
      o = r.backgroundImage && r.backgroundImage !== "none",
      i =
        (r.maskImage && r.maskImage !== "none") ||
        (r.webkitMaskImage && r.webkitMaskImage !== "none");
    if (o || i || n.tagName === "CANVAS") return !0;
  }
  return !1;
}
var su,
  Q,
  $t,
  ee,
  C,
  oe,
  Cn,
  Pr,
  gn,
  Mt,
  at,
  bu,
  cl,
  Zr,
  Au,
  ul,
  dl,
  fl,
  hl,
  Rt,
  ml,
  ce,
  pl,
  _n,
  yn,
  wn,
  Dr,
  Wa,
  wl,
  vl,
  Sl,
  Fu,
  qa,
  Tt,
  zu,
  Hr,
  Ua,
  Va,
  xl,
  Ga,
  _t,
  md,
  wd,
  tt,
  Wr,
  Xa,
  El,
  kd,
  Br,
  En,
  Cl,
  Dd,
  nt,
  el,
  ot,
  rl,
  Rl,
  it,
  M,
  Df,
  Nr,
  I,
  Pl,
  eh,
  ll,
  Fl = io(() => {
    ((su = Object.defineProperty),
      (Q = (e, t) => () => (e && (t = e((e = 0))), t)),
      ($t = (e, t) => {
        for (var n in t) su(e, n, { get: t[n], enumerable: !0 });
      }));
    oe = Q(() => {
      ((ee = class extends Map {
        constructor(e = 100, ...t) {
          (super(...t), (this._maxSize = e));
        }
        set(e, t) {
          if (this.size >= this._maxSize && !this.has(e)) {
            let n = this.keys().next().value;
            n !== void 0 && this.delete(n);
          }
          return super.set(e, t);
        }
      }),
        (C = {
          image: new ee(100),
          background: new ee(100),
          resource: new ee(150),
          defaultStyle: new ee(30),
          baseStyle: new ee(50),
          computedStyle: new WeakMap(),
          measureHints: new WeakMap(),
          font: new Set(),
          session: {
            styleMap: new Map(),
            styleCache: new WeakMap(),
            nodeMap: new Map(),
          },
        }));
    });
    Cn = Q(() => {});
    at = Q(() => {
      (Cn(),
        (Pr = hu("[snapDOM]", { ttlMs: 3 * 6e4, maxEntries: 10 })),
        (gn = new Map()),
        (Mt = new Map()));
    });
    bu = Q(() => {
      (oe(), Cn(), at());
    });
    hl = Q(() => {
      (oe(),
        (cl = new Set([
          "meta",
          "script",
          "noscript",
          "title",
          "link",
          "template",
        ])),
        (Zr = new Set([
          "meta",
          "link",
          "style",
          "title",
          "noscript",
          "script",
          "template",
          "g",
          "defs",
          "use",
          "marker",
          "mask",
          "clipPath",
          "pattern",
          "path",
          "polygon",
          "polyline",
          "line",
          "circle",
          "ellipse",
          "rect",
          "filter",
          "lineargradient",
          "radialgradient",
          "stop",
        ])),
        (Au = [
          "div",
          "span",
          "p",
          "a",
          "img",
          "ul",
          "li",
          "button",
          "input",
          "select",
          "textarea",
          "label",
          "section",
          "article",
          "header",
          "footer",
          "nav",
          "main",
          "aside",
          "h1",
          "h2",
          "h3",
          "h4",
          "h5",
          "h6",
          "table",
          "thead",
          "tbody",
          "tr",
          "td",
          "th",
        ]),
        (ul = /(?:^|-)(animation|transition)(?:-|$)/i),
        (dl =
          /^(--.+|view-timeline|scroll-timeline|animation-trigger|offset-|position-try|app-region|interactivity|overlay|view-transition|-webkit-locale|-webkit-user-(?:drag|modify)|-webkit-tap-highlight-color|-webkit-text-security)$/i),
        (fl = new Set([
          "cursor",
          "pointer-events",
          "touch-action",
          "user-select",
          "print-color-adjust",
          "speak",
          "reading-flow",
          "reading-order",
          "anchor-name",
          "anchor-scope",
          "container-name",
          "container-type",
          "timeline-scope",
          "zoom",
        ])));
    });
    Rt = Q(() => {});
    ((ml = Q(() => {})),
      (ce = Q(() => {
        (bu(), hl(), Rt(), Cn(), ml());
      })),
      (pl = {}));
    $t(pl, { toCanvas: () => An });
    ((_n = Q(() => {
      Rt();
    })),
      (yn = {}));
    $t(yn, { rasterize: () => yl });
    ((wn = Q(() => {
      _n();
    })),
      (Dr = {}));
    $t(Dr, { toImg: () => Ha, toSvg: () => Ha });
    ((Wa = Q(() => {
      (ce(), wn());
    })),
      (wl = {}));
    $t(wl, { toBlob: () => bl });
    ((vl = Q(() => {
      _n();
    })),
      (Sl = {}));
    $t(Sl, { download: () => Pu });
    Fu = Q(() => {
      (vl(), _n(), Rt());
    });
    ce();
    ce();
    oe();
    ((qa = new WeakMap()), (Tt = new Map()), (zu = 2e3), (Hr = 0));
    Ua = !1;
    Va = new WeakMap();
    hl();
    ((xl = ["fill", "stroke", "color", "background-color", "stop-color"]),
      (Ga = new Map()));
    ce();
    ce();
    oe();
    at();
    _t = new ee(80);
    md = /\bblob:[^)"'\s]+/g;
    Rt();
    ce();
    Cn();
    oe();
    ((wd = [
      /font\s*awesome/i,
      /material\s*icons/i,
      /ionicons/i,
      /glyphicons/i,
      /feather/i,
      /bootstrap\s*icons/i,
      /remix\s*icons/i,
      /heroicons/i,
      /layui/i,
      /lucide/i,
    ]),
      (tt = Object.assign(
        {
          materialIconsFilled:
            "https://fonts.gstatic.com/s/materialicons/v48/flUhRq6tzZclQEJ-Vdg-IuiaDsNcIhQ8tQ.woff2",
          materialIconsOutlined:
            "https://fonts.gstatic.com/s/materialiconsoutlined/v110/gok-H7zzDkdnRel8-DQ6KAXJ69wP1tGnf4ZGhUcel5euIg.woff2",
          materialIconsRound:
            "https://fonts.gstatic.com/s/materialiconsround/v109/LDItaoyNOAY6Uewc665JcIzCKsKc_M9flwmPq_HTTw.woff2",
          materialIconsSharp:
            "https://fonts.gstatic.com/s/materialiconssharp/v110/oPWQ_lt5nv4pWNJpghLP75WiFR4kLh3kvmvRImcycg.woff2",
        },
        (typeof window < "u" && window.__SNAPDOM_ICON_FONTS__) || {},
      )),
      (Wr = []));
    Xa = new Map();
    at();
    ((El = new Set([
      "serif",
      "sans-serif",
      "monospace",
      "cursive",
      "fantasy",
      "system-ui",
      "emoji",
      "math",
      "fangsong",
      "ui-serif",
      "ui-sans-serif",
      "ui-monospace",
      "ui-rounded",
    ])),
      (kd = ["katex", "mathjax", "mathml"]));
    ((Br =
      /@import\s+(?:url\(\s*(['"]?)([^)"']+)\1\s*\)|(['"])([^"']+)\3)([^;]*);/g),
      (En = 4));
    ((Cl = /url\((["']?)([^"')]+)\1\)/g), (Dd = /@font-face[^{}]*\{[^}]*\}/g));
    oe();
    at();
    oe();
    ((nt = new WeakMap()), (el = 1e3));
    ((ot = new WeakMap()), (rl = -1));
    oe();
    at();
    Rl = "http://www.w3.org/1999/xlink";
    ce();
    ce();
    oe();
    it = [];
    ce();
    ((M = (e, t = 3) =>
      Number.isFinite(e) ? Math.round(e * 10 ** t) / 10 ** t : e),
      (Df = /::-webkit-scrollbar(-[a-z]+)?\b/i));
    Nr = null;
    oe();
    Rt();
    ml();
    ce();
    at();
    oe();
    ((I = Object.assign(th, { plugins: Jf })),
      (Pl = Symbol("snapdom.internal")),
      (eh = Symbol("snapdom.internal.silent")),
      (ll = !1));
    I.capture = async (e, t, n) => {
      if (n !== Pl)
        throw new Error(
          "[snapdom.capture] is internal. Use snapdom(...) instead.",
        );
      let r = await Nl(e, t),
        o = {
          img: async (p, m) => {
            let { toImg: y } = await Promise.resolve().then(() => (Wa(), Dr));
            return y(r, { ...p, ...(m || {}) });
          },
          svg: async (p, m) => {
            let { toSvg: y } = await Promise.resolve().then(() => (Wa(), Dr));
            return y(r, { ...p, ...(m || {}) });
          },
          canvas: async (p, m) => {
            let { toCanvas: y } = await Promise.resolve().then(
              () => (_n(), pl),
            );
            return y(r, { ...p, ...(m || {}) });
          },
          blob: async (p, m) => {
            let { toBlob: y } = await Promise.resolve().then(() => (vl(), wl));
            return y(r, { ...p, ...(m || {}) });
          },
          png: async (p, m) => {
            let { rasterize: y } = await Promise.resolve().then(
              () => (wn(), yn),
            );
            return y(r, { ...p, ...(m || {}), format: "png" });
          },
          jpeg: async (p, m) => {
            let { rasterize: y } = await Promise.resolve().then(
              () => (wn(), yn),
            );
            return y(r, { ...p, ...(m || {}), format: "jpeg" });
          },
          webp: async (p, m) => {
            let { rasterize: y } = await Promise.resolve().then(
              () => (wn(), yn),
            );
            return y(r, { ...p, ...(m || {}), format: "webp" });
          },
          download: async (p, m) => {
            let { download: y } = await Promise.resolve().then(
              () => (Fu(), Sl),
            );
            return y(r, { ...p, ...(m || {}) });
          },
        },
        i = {};
      for (let p of ["img", "svg", "canvas", "blob", "png", "jpeg", "webp"])
        i[p] = async (m) => o[p](t, { ...(m || {}), [eh]: !0 });
      i.jpg = i.jpeg;
      let a = { ...t, export: { url: r }, exports: i },
        l = await bf("defineExports", a),
        s = Object.assign({}, ...l.filter((p) => p && typeof p == "object")),
        c = { ...o, ...s };
      c.jpeg && !c.jpg && (c.jpg = (p, m) => c.jpeg(p, m));
      function u(p, m) {
        let y = { ...t, ...(m || {}) };
        return (
          (p === "jpeg" || p === "jpg") &&
            (y.backgroundColor == null ||
              y.backgroundColor === "transparent") &&
            (y.backgroundColor = "#ffffff"),
          y
        );
      }
      let d = !1,
        f = Promise.resolve();
      async function h(p, m) {
        let y = async () => {
          let b = c[p];
          if (!b) throw new Error(`[snapdom] Unknown export type: ${p}`);
          let v = u(p, m),
            w = { ...t, export: { type: p, options: v, url: r } };
          await Le("beforeExport", w);
          let x = await b(w, v);
          return (
            await Le("afterExport", w, x),
            d || ((d = !0), await Le("afterSnap", t)),
            x
          );
        };
        return (f = f.then(y));
      }
      let g = {
        url: r,
        toRaw: () => r,
        to: (p, m) => h(p, m),
        toImg: (p) => h("img", p),
        toSvg: (p) => h("svg", p),
        toCanvas: (p) => h("canvas", p),
        toBlob: (p) => h("blob", p),
        toPng: (p) => h("png", p),
        toJpg: (p) => h("jpg", p),
        toWebp: (p) => h("webp", p),
        download: (p) => h("download", p),
      };
      for (let p of Object.keys(c)) {
        let m = "to" + p.charAt(0).toUpperCase() + p.slice(1);
        g[m] || (g[m] = (y) => h(p, y));
      }
      return g;
    };
    I.toRaw = (e, t) => I(e, t).then((n) => n.toRaw());
    I.toImg = (e, t) => I(e, t).then((n) => n.toImg());
    I.toSvg = (e, t) => I(e, t).then((n) => n.toSvg());
    I.toCanvas = (e, t) => I(e, t).then((n) => n.toCanvas());
    I.toBlob = (e, t) => I(e, t).then((n) => n.toBlob());
    I.toPng = (e, t) => I(e, { ...t, format: "png" }).then((n) => n.toPng());
    I.toJpg = (e, t) => I(e, { ...t, format: "jpeg" }).then((n) => n.toJpg());
    I.toWebp = (e, t) => I(e, { ...t, format: "webp" }).then((n) => n.toWebp());
    I.download = (e, t) => I(e, t).then((n) => n.download());
  });
var zl = {};
ss(zl, { captureScreenshot: () => ih });
async function ih() {
  let e = document.querySelector("a.branding-pill");
  e && (e.style.display = "none");
  let t = new Map(),
    n = [...document.querySelectorAll("*")].filter(
      (r) =>
        r.children.length === 0 &&
        [...r.childNodes].every((o) => o.nodeType === Node.TEXT_NODE),
    );
  for (let r of n) {
    let o = r;
    if (!o.style) continue;
    let i = o.style.whiteSpace,
      a = r.getBoundingClientRect().height;
    ((o.style.whiteSpace = "nowrap"),
      r.getBoundingClientRect().height < a
        ? (o.style.whiteSpace = i)
        : t.set(o, i));
  }
  try {
    let r = { cache: "disabled" },
      o = Symbol("snapdom-embedfonts-timeout"),
      i = await Promise.race([
        I(document.body, { ...r, embedFonts: !0 }),
        new Promise((d) => setTimeout(() => d(o), oh)),
      ]),
      l = await (
        i === o ? await I(document.body, { ...r, embedFonts: !1 }) : i
      ).toBlob({ type: "png" });
    if (!l) throw new Error("snapdom returned null");
    let s = document.body.scrollWidth,
      c = document.body.scrollHeight;
    return window.scrollX === 0 &&
      window.scrollY === 0 &&
      s <= window.innerWidth &&
      c <= window.innerHeight
      ? l
      : await ah(l);
  } finally {
    (t.forEach((r, o) => {
      o.style.whiteSpace = r;
    }),
      e && (e.style.display = ""));
  }
}
async function ah(e) {
  let t = await createImageBitmap(e),
    n = t.width / document.body.scrollWidth,
    r = t.height / document.body.scrollHeight,
    o = window.devicePixelRatio || 1,
    i = document.createElement("canvas");
  ((i.width = Math.floor(window.innerWidth * o)),
    (i.height = Math.floor(window.innerHeight * o)));
  let a = i.getContext("2d");
  ((a.imageSmoothingEnabled = !0), (a.imageSmoothingQuality = "high"));
  let l = Math.max(0, window.scrollX * n),
    s = Math.max(0, window.scrollY * r),
    c = Math.min(window.innerWidth * n, t.width - l),
    u = Math.min(window.innerHeight * r, t.height - s);
  return (
    a.drawImage(t, l, s, c, u, 0, 0, i.width, i.height),
    t.close(),
    new Promise((d, f) => {
      i.toBlob((h) => {
        h ? d(h) : f(new Error("toBlob failed"));
      }, "image/png");
    })
  );
}
var oh,
  Dl = io(() => {
    "use strict";
    Fl();
    oh = 4e3;
  });
function us() {
  let e = new Map();
  return {
    getItem: (t) => e.get(t) ?? null,
    setItem: (t, n) => {
      e.set(t, n);
    },
    removeItem: (t) => {
      e.delete(t);
    },
    clear: () => {
      e.clear();
    },
    key: (t) => [...e.keys()][t] ?? null,
    get length() {
      return e.size;
    },
  };
}
function ds(e) {
  try {
    let t = window[e];
    return (t.setItem("__test__", "1"), t.removeItem("__test__"), !0);
  } catch {
    return !1;
  }
}
function ao(e) {
  if (!ds(e))
    try {
      Object.defineProperty(window, e, {
        value: us(),
        configurable: !0,
        writable: !0,
      });
    } catch {}
}
ao("localStorage");
ao("sessionStorage");
var ze = Nt(so(), 1);
var co = ["usageToken", "zite-dev", "branding"];
var ms = ["zite-dev-sandbox.com", "zite-dev-app.com"],
  ps = ["zite-sandbox.com", "zite-app.com"],
  te = [...ms, ...ps].some(
    (e) =>
      window.location.hostname === e ||
      window.location.hostname.endsWith(`.${e}`),
  ),
  uo = `<svg
      width="20"
      height="20"
      style="margin-left: 4px;"
      viewBox="0 0 501 501"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect
        x="0.5"
        y="0.5"
        width="500"
        height="500"
        rx="65.5308"
        fill="#211C20"
      />
      <g clip-path="url(#clip0_15_2)">
        <path
          d="M124.331 107.402C132.594 99.9972 143.299 95.9021 154.394 95.9021H310.936L243.368 163.85C229.268 178.028 210.098 186.001 190.102 186.001H154.394C113.062 186.001 93.5506 134.988 124.331 107.402Z"
          fill="#FFC738"
        />
        <path
          d="M377.819 394.079C369.559 401.484 358.851 405.578 347.758 405.578H191.215L258.783 337.632C272.883 323.452 292.053 315.48 312.048 315.48H347.758C389.088 315.48 408.599 366.493 377.819 394.079Z"
          fill="#FFC738"
        />
        <path
          d="M338.418 105.966L105.566 338.833C89.915 354.485 89.915 379.863 105.566 395.515C121.218 411.167 146.594 411.167 162.245 395.515L395.097 162.648C410.749 146.996 410.749 121.619 395.097 105.966C379.446 90.3138 354.07 90.3138 338.418 105.966Z"
          fill="#FFC738"
        />
      </g>
      <defs>
        <clipPath id="clip0_15_2">
          <rect
            width="316.514"
            height="318.48"
            fill="white"
            transform="translate(92.2432 91.5879)"
          />
        </clipPath>
      </defs>
    </svg>`,
  fo = `<svg height="12" viewBox="0 0 174 70" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M0.168 68V56L37.512 11.744H1.32V0.799995H52.008V12.8L15.24 56.864H54.408V68H0.168ZM62.3715 68V20H75.2355V68H62.3715ZM62.3715 13.76V0.799995H75.2355V13.76H62.3715ZM107.126 68C97.8135 68 92.3415 63.392 92.3415 54.176V29.6H82.1655V20H92.3415V6.56H105.109V20H118.55V29.6H105.109V51.968C105.109 55.424 107.03 57.44 110.486 57.44H118.55V68H107.126ZM149.072 69.536C136.112 69.536 124.4 61.184 124.4 44C124.4 28.064 134.864 18.464 149.456 18.464C163.376 18.464 173.744 26.528 173.744 42.368C173.744 44.384 173.552 45.824 173.36 46.88H136.688C136.976 55.712 142.928 59.552 149.648 59.552C154.736 59.552 159.248 57.44 160.688 52.352H173.072C171.248 63.872 161.456 69.536 149.072 69.536ZM136.976 39.392H160.784C160.88 32.384 156.272 27.776 149.168 27.776C142.256 27.776 137.36 32.48 136.976 39.392Z" fill="black"/>
</svg>`;
var $e = null;
function ho(e) {
  $e = e;
}
function mo(e) {
  let t = () => {
    let n = document.location.href,
      r = document.querySelector("body"),
      o = new MutationObserver(() => {
        n !== document.location.href &&
          ((n = document.location.href),
          e.send("navigation", { url: document.location.pathname }),
          $e && $e(document.location.pathname));
      });
    r && o.observe(r, { childList: !0, subtree: !0 });
  };
  document.readyState === "complete" ? t() : window.addEventListener("load", t);
}
function po() {
  let e = () => {
    let t = document.location.href,
      n = document.querySelector("body"),
      r = new MutationObserver(() => {
        t !== document.location.href &&
          ((t = document.location.href), $e && $e(document.location.pathname));
      });
    (n && r.observe(n, { childList: !0, subtree: !0 }),
      window.addEventListener("popstate", () => {
        t !== document.location.href &&
          ((t = document.location.href), $e && $e(document.location.pathname));
      }));
  };
  document.readyState === "complete" ? e() : window.addEventListener("load", e);
}
function go() {
  let e = history.pushState.bind(history),
    t = {
      apply(r, o, i) {
        let [a, l, s] = i,
          u = new URL(window.location.href).searchParams,
          d = new URL(s, window.location.origin);
        return (
          u.forEach((f, h) => {
            co.includes(h) &&
              (d.searchParams.has(h) || d.searchParams.append(h, f));
          }),
          r.call(o, a, l, d.toString())
        );
      },
    },
    n = new Proxy(e, t);
  history.pushState = n;
}
var yo = "zite_visitor_id",
  Rn = "zite_session_id",
  zt = "zite_session_start",
  wo = "zite_last_activity",
  gs = 30 * 60 * 1e3,
  ys = 5e3,
  ws = 500,
  Be = null,
  Dt = null,
  We = null,
  Ft = [],
  ct = null,
  On = null,
  In = 0;
function ut() {
  return typeof crypto < "u" && crypto.randomUUID
    ? crypto.randomUUID()
    : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (e) => {
        let t = (Math.random() * 16) | 0;
        return (e === "x" ? t : (t & 3) | 8).toString(16);
      });
}
function bs() {
  try {
    let e = localStorage.getItem(yo);
    return (e || ((e = ut()), localStorage.setItem(yo, e)), e);
  } catch {
    return ut();
  }
}
function vs() {
  try {
    let e = sessionStorage.getItem(Rn);
    return (e || ((e = ut()), sessionStorage.setItem(Rn, e)), e);
  } catch {
    return ut();
  }
}
function Ss() {
  try {
    let e = sessionStorage.getItem(zt);
    if (e) return parseInt(e, 10);
    let t = Date.now();
    return (sessionStorage.setItem(zt, t.toString()), t);
  } catch {
    return Date.now();
  }
}
function xs() {
  let e = Date.now();
  try {
    sessionStorage.setItem(zt, e.toString());
  } catch {}
  return e;
}
function Es() {
  try {
    let e = sessionStorage.getItem(wo);
    return e ? parseInt(e, 10) : 0;
  } catch {
    return 0;
  }
}
function Cs() {
  try {
    sessionStorage.setItem(wo, Date.now().toString());
  } catch {}
}
function bo() {
  let e = Es();
  return e === 0 ? !1 : Date.now() - e > gs;
}
function vo() {
  We = ut();
  try {
    sessionStorage.setItem(Rn, We);
  } catch {}
  (xs(),
    So({
      eventType: "session_start",
      appId: Be.appId,
      visitorId: Dt,
      sessionId: We,
      path: window.location.pathname,
      timestamp: Date.now(),
      referrer: document.referrer || void 0,
      userAgent: navigator.userAgent,
      screenWidth: window.screen?.width,
      screenHeight: window.screen?.height,
    }));
}
function As() {
  try {
    return !sessionStorage.getItem(zt);
  } catch {
    return !0;
  }
}
function _s(e) {
  if (!Be || e.length === 0) return;
  let t = `${Be.endpointUrl}/public/zite/analytics`,
    n = JSON.stringify({ events: e });
  if (navigator.sendBeacon) {
    let r = new Blob([n], { type: "application/json" });
    navigator.sendBeacon(t, r);
  } else
    fetch(t, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: n,
      keepalive: !0,
    }).catch(() => {});
}
function So(e) {
  Ft.push(e);
}
function xo() {
  if (Ft.length === 0) return;
  let e = [...Ft];
  ((Ft = []), _s(e));
}
function Ms() {
  ct || (ct = setInterval(xo, ys));
}
function Ls() {
  ct && (clearInterval(ct), (ct = null));
}
function Nn(e, t, n) {
  if (!Be || !Dt || !We) return;
  (bo() && vo(), Cs());
  let r = {
    eventType: e,
    appId: Be.appId,
    visitorId: Dt,
    sessionId: We,
    path: t,
    timestamp: Date.now(),
    ...n,
  };
  So(r);
}
function ks(e) {
  let t = Date.now();
  (e === On && t - In < ws) || ((On = e), (In = t), Nn("pageview", e));
}
function Ts() {
  (Ls(), xo());
}
function Pn() {
  let e = window.__ziteAnalytics;
  if (!e?.enabled) return;
  ((Be = e), (Dt = bs()), (We = vs()));
  let t = As();
  (!t && bo()
    ? vo()
    : (Ss(),
      t &&
        Nn("session_start", window.location.pathname, {
          referrer: document.referrer || void 0,
          userAgent: navigator.userAgent,
          screenWidth: window.screen?.width,
          screenHeight: window.screen?.height,
        })),
    (On = window.location.pathname),
    (In = Date.now()),
    Nn("pageview", window.location.pathname),
    Ms(),
    ho(ks),
    window.top === window.self && po(),
    window.addEventListener("beforeunload", Ts));
}
var en = Nt(rr(), 1);
var gt = [];
function Qt({ message: e, stack: t }) {
  (gt.push({ timestamp: Date.now(), message: e, stack: t }),
    gt.length > 5 && gt.shift());
}
var lc = ["Permission denied:"],
  gi = (e) => lc.some((t) => e.includes(t));
var H = "__zite_permission_error_overlay__",
  yi = "__zite_permission_error_overlay_style__",
  xi = "__zite_permission_error_messages__",
  or = "#FBFBFB";
var wi = "#737373",
  sc = "#333333",
  bi = "#171717",
  vi = "#FAF5FF",
  Si = "#F3E8FF",
  cc = "#A855F7",
  uc = "#7E22CE",
  dc =
    '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>',
  Jt = new Set();
function fc() {
  if (document.getElementById(yi)) return;
  let e = document.createElement("style");
  ((e.id = yi),
    (e.textContent = `
    #${H} {
      position: fixed;
      inset: 0;
      z-index: 2147483647;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      background-color: rgba(0, 0, 0, 0.4);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
        "Helvetica Neue", Arial, sans-serif;
      -webkit-font-smoothing: antialiased;
      animation: __zpe_overlay_in 200ms ease-out;
    }
    @keyframes __zpe_overlay_in {
      from { opacity: 0; }
      to   { opacity: 1; }
    }

    /* Outer wrapper \u2014 mirrors AlertDialogContent: gray-50, rounded-2xl, p-1, shadow-alert-outer */
    #${H} .__zpe_outer {
      width: 420px;
      max-width: 100%;
      background-color: ${or};
      border-radius: 16px;
      padding: 4px;
      box-shadow:
        0 0 0 1px rgba(0, 0, 0, 0.04),
        0 0 1px 0 rgba(0, 0, 0, 0.02),
        0 1px 1px -0.5px rgba(0, 0, 0, 0.04),
        0 6px 6px -3px rgba(0, 0, 0, 0.04),
        0 12px 12px -6px rgba(0, 0, 0, 0.03),
        0 24px 24px -12px rgba(0, 0, 0, 0.02);
      animation: __zpe_pop 200ms cubic-bezier(0.16, 1, 0.3, 1);
    }
    @keyframes __zpe_pop {
      from { opacity: 0; transform: scale(0.96); }
      to   { opacity: 1; transform: scale(1); }
    }

    /* Inner white card \u2014 bg-white, rounded-xl, shadow-alert-inner, px-4 pt-4 pb-3 */
    #${H} .__zpe_inner {
      background-color: #ffffff;
      border-radius: 12px;
      padding: 16px 16px 12px 16px;
      box-shadow:
        0 0 0 1px rgba(0, 0, 0, 0.08),
        0 12px 32px 0 rgba(0, 0, 0, 0.02);
    }

    /* Title \u2014 text-[18px] semibold gray-900 leading-[20px], with subtle purple icon */
    #${H} .__zpe_title {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 18px;
      font-weight: 600;
      line-height: 20px;
      color: ${bi};
      margin: 0;
      letter-spacing: -0.18px;
    }
    #${H} .__zpe_title_icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 22px;
      height: 22px;
      border-radius: 6px;
      background-color: ${vi};
      color: ${cc};
      flex-shrink: 0;
    }

    /* Description \u2014 text-sm medium gray-500 leading-[21px] pt-1.5 */
    #${H} .__zpe_desc {
      font-size: 14px;
      font-weight: 500;
      line-height: 21px;
      color: ${wi};
      margin: 6px 0 0 0;
      letter-spacing: -0.14px;
    }

    /* Details disclosure */
    #${H} .__zpe_details {
      margin-top: 8px;
    }
    #${H} .__zpe_details summary {
      cursor: pointer;
      font-size: 12.5px;
      font-weight: 500;
      color: ${wi};
      list-style: none;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 6px;
      margin-left: -6px;
      border-radius: 6px;
      transition: background-color 120ms ease, color 120ms ease;
      user-select: none;
      outline: none;
    }
    #${H} .__zpe_details summary::-webkit-details-marker {
      display: none;
    }
    #${H} .__zpe_details summary:hover {
      background-color: ${or};
      color: ${sc};
    }
    #${H} .__zpe_details summary::before {
      content: "";
      width: 0;
      height: 0;
      border-left: 4px solid currentColor;
      border-top: 3px solid transparent;
      border-bottom: 3px solid transparent;
      transition: transform 140ms ease;
    }
    #${H} .__zpe_details[open] summary::before {
      transform: rotate(90deg);
    }
    #${H} .__zpe_messages {
      margin: 8px 0 4px 0;
      padding: 10px 12px;
      background-color: ${vi};
      border: 1px solid ${Si};
      border-radius: 8px;
      list-style: none;
      font-size: 11.5px;
      color: ${uc};
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      line-height: 1.55;
      word-break: break-word;
      max-height: 200px;
      overflow-y: auto;
    }
    #${H} .__zpe_messages li + li {
      margin-top: 6px;
      padding-top: 6px;
      border-top: 1px solid ${Si};
    }

    /* Footer + button \u2014 modeled on Button "outline" variant: white bg, gray-900 text, shadow-input-default, h-6.5 (26px) rounded-lg */
    #${H} .__zpe_footer {
      display: flex;
      justify-content: flex-end;
      margin-top: 6px;
    }
    #${H} .__zpe_btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      height: 26px;
      padding: 0 10px;
      font-family: inherit;
      font-size: 13px;
      font-weight: 500;
      letter-spacing: -0.13px;
      color: ${bi};
      background-color: #ffffff;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      transition: box-shadow 140ms ease, background-color 140ms ease;
      box-shadow:
        0 0 0 1px rgba(0, 0, 0, 0.10),
        0 1px 3px 0 rgba(0, 0, 0, 0.16);
      outline: none;
    }
    #${H} .__zpe_btn:hover {
      box-shadow:
        inset 0 -3px 4px 1px rgba(0, 0, 0, 0.03),
        0 0 0 1px rgba(0, 0, 0, 0.18),
        0 1px 3px 0 rgba(0, 0, 0, 0.24),
        0 0 6px 1px rgba(0, 0, 0, 0.02);
    }
    #${H} .__zpe_btn:focus-visible {
      box-shadow:
        0 0 0 1px rgba(0, 0, 0, 0.18),
        0 1px 3px 0 rgba(0, 0, 0, 0.24),
        0 0 0 3px rgba(210, 210, 210, 0.35);
    }
    #${H} .__zpe_btn:active {
      background-color: ${or};
    }
  `),
    document.head.appendChild(e));
}
function Ei(e) {
  if (typeof document > "u" || !document.body) return;
  if (document.getElementById(H)) {
    hc(e);
    return;
  }
  (fc(), Jt.clear(), Jt.add(e));
  let n = document.createElement("div");
  ((n.id = H),
    n.setAttribute("role", "dialog"),
    n.setAttribute("aria-modal", "true"),
    n.setAttribute("aria-labelledby", "__zpe_title"),
    n.setAttribute("aria-describedby", "__zpe_desc"));
  let r = document.createElement("div");
  r.className = "__zpe_outer";
  let o = document.createElement("div");
  o.className = "__zpe_inner";
  let i = document.createElement("h2");
  ((i.id = "__zpe_title"),
    (i.className = "__zpe_title"),
    (i.innerHTML = `<span class="__zpe_title_icon">${dc}</span><span>Missing permissions</span>`));
  let a = document.createElement("p");
  ((a.id = "__zpe_desc"),
    (a.className = "__zpe_desc"),
    (a.textContent =
      "This action isn't available with your current access. Contact the app's owner if you need it enabled."));
  let l = document.createElement("details");
  l.className = "__zpe_details";
  let s = document.createElement("summary");
  s.textContent = "Show details";
  let c = document.createElement("ul");
  ((c.id = xi), (c.className = "__zpe_messages"));
  let u = document.createElement("li");
  ((u.textContent = e), c.appendChild(u), l.appendChild(s), l.appendChild(c));
  let d = document.createElement("div");
  d.className = "__zpe_footer";
  let f = document.createElement("button");
  ((f.type = "button"),
    (f.textContent = "Dismiss"),
    (f.className = "__zpe_btn"),
    f.addEventListener("click", () => {
      n.remove();
    }),
    d.appendChild(f),
    o.appendChild(i),
    o.appendChild(a),
    o.appendChild(l),
    o.appendChild(d),
    r.appendChild(o),
    n.appendChild(r),
    document.body.appendChild(n));
}
function hc(e) {
  if (Jt.has(e)) return;
  Jt.add(e);
  let t = document.getElementById(xi);
  if (!t) return;
  let n = document.createElement("li");
  ((n.textContent = e), t.appendChild(n));
}
var Mi =
    te || (typeof window < "u" && window.location.search.includes("zite-dev")),
  tn = (e) => {
    Mi || (gi(e) && Ei(e));
  };
function Li() {
  Mi ||
    (window.addEventListener("error", (e) => {
      e?.message && tn(e.message);
    }),
    window.addEventListener("unhandledrejection", (e) => {
      let t = e?.reason?.message;
      t && tn(t);
    }));
}
var mc = [
    "Failed to fetch",
    "Load failed",
    "NetworkError when attempting to fetch resource.",
  ],
  Ci = (e) => mc.some((t) => e.includes(t)),
  Ai = [
    "chrome-extension://",
    "moz-extension://",
    "safari-extension://",
    "safari-web-extension://",
  ],
  _i = (e, t) => {
    let n = !!e?.stack && Ai.some((o) => e.stack.includes(o)),
      r = !!t && Ai.some((o) => t.includes(o));
    return n || r;
  },
  ki = (e) => {
    if (!e.startsWith("http")) return !1;
    try {
      return new URL(e).hostname !== window.location.hostname;
    } catch {
      return !1;
    }
  },
  pc = (e) => (e ? ki(e) : !1),
  gc = (e) => {
    if (!e?.stack) return !1;
    let t = e.stack.match(/https?:\/\/[^\s)]+/);
    return t ? ki(t[0]) : !1;
  };
function yc(e) {
  if (!e) return "";
  let t =
      e.stack?.split(`
`) || [],
    n =
      t.find(
        (r) =>
          r.includes("/src/") ||
          (!r.includes("node_modules/") && !r.includes("at new Error")),
      ) ||
      t[0] ||
      "";
  return [e.name, e.message, n.trim()].join(":");
}
function Ti(e) {
  let t = new Set();
  ((window._ziteOnFixError = async (n) => {
    try {
      let r = n?.error ?? n;
      if (!r || !r.stack) {
        console.warn("Invalid error object", n);
        return;
      }
      let o = await new en.default(r)
        .withSourcesAsync()
        .then((i) => i.asTable());
      e.send("fix", { message: n.message, stack: o });
    } catch (r) {
      console.error("Error in error handler:", r);
      let o = n.lineno && n.colno && n.filename;
      (n.message || o) &&
        e.send("fix", {
          message: n.message || "An unexpected error occurred.",
          stack: o ? `at ${n.filename}:${n.lineno}:${n.colno}` : void 0,
        });
    }
  }),
    (window._ziteOnReload = async () => {
      window.location.reload();
    }),
    window.addEventListener("error", async (n) => {
      if (n.message === "Script error." && !n.filename && !n.error) {
        console.info("[CreatorStudio] A third-party script threw an error.");
        return;
      }
      if (!Ci(n.message)) {
        if (_i(n.error, n.filename)) {
          console.info("[Zite] Ignoring error from browser extension.");
          return;
        }
        if (pc(n.filename)) {
          console.info("[Zite] Ignoring error from third-party script.");
          return;
        }
        tn(n.message);
        try {
          let r = yc(n.error),
            o = await new en.default(n.error)
              .cleanAsync()
              .then((i) => i.asTable());
          (t.has(r) ||
            (t.add(r),
            e.send("error", { message: n.message, stack: te ? o : void 0 })),
            Qt({ message: n.message, stack: te ? o : void 0 }));
        } catch (r) {
          console.error("Error in error handler:", r);
          let o = n.lineno && n.colno && n.filename;
          (n.message || o) &&
            e.send("error", {
              message: n.message || "An unexpected error occurred.",
              stack: o ? `at ${n.filename}:${n.lineno}:${n.colno}` : void 0,
            });
        }
      }
    }),
    window.addEventListener("unhandledrejection", async (n) => {
      let r = n.reason?.message || "Unhandled promise rejection";
      if (Ci(r)) return;
      if (_i(n.reason)) {
        console.info("[Zite] Ignoring error from browser extension.");
        return;
      }
      if (gc(n.reason)) {
        console.info("[Zite] Ignoring rejection from third-party script.");
        return;
      }
      tn(r);
      let o = await new en.default(n.reason)
          .cleanAsync()
          .then((a) => a.asTable()),
        i = `${n.reason?.name || "UnhandledRejection"}:${r}:${
          o.split(`
`)[1] || ""
        }`;
      t.has(i) ||
        (t.add(i), e.send("error", { message: r, stack: te ? o : void 0 }));
    }));
}
var Ji = Nt(Qi(), 1);
var ea = Nt(rr(), 1);
var Gc = ["the above error occurred in", "warning:"];
function ta(e) {
  let t = { log: console.log, warn: console.warn, error: console.error },
    n = { log: "info", warn: "warn", error: "error" };
  Object.keys(n).forEach((r) => {
    let o = n[r],
      i = t[r];
    console[r] = function (...a) {
      i.apply(console, a);
      let l = a
          .map((u) => (typeof u == "string" ? u : (0, Ji.default)(u)))
          .join(" "),
        s = l.toLowerCase(),
        c = Gc.some((u) => s.startsWith(u));
      if ((r === "error" || r === "warn") && te && !c) {
        let d = new Error().stack
          ?.split(
            `
`,
          )
          .slice(2).join(`
`);
        new ea.default(d).cleanAsync().then((f) => {
          let h = f.asTable();
          (Qt({ message: l, stack: h }),
            e.send("console", {
              logLevel: o,
              message:
                l +
                `
` +
                h,
            }));
        });
      } else e.send("console", { logLevel: o, message: l });
    };
  });
}
var na = "rgba(245, 180, 20, 0.1)",
  ra = "1px solid rgba(245, 180, 20, 0.6)",
  yr = "0 0 0 2px rgba(254, 199, 57, 1)",
  wr = "0 0 0 2px rgba(254, 199, 57, 0.6)",
  oa = "rgba(254, 199, 57, 1)",
  ia = "#000000",
  aa = "11px",
  la = "2px 6px",
  sa = "3px";
var fa = (e) => {
    let [t, n, r] = e.split("|");
    return {
      fileName: t,
      line: parseInt(n || "0", 10),
      column: parseInt(r || "0", 10),
    };
  },
  Cr = "__app_root__",
  ha = !0,
  ma = !1;
function Ar(e) {
  ma = e;
}
var vr = null;
function pa(e) {
  vr = new Set(e);
}
function cn(e) {
  if (e === Cr || !vr) return !0;
  let { fileName: t } = fa(e);
  return t ? vr.has(t) : !1;
}
function ga(e) {
  ha = e;
}
var Xc = {
  div: "Container",
  span: "Text",
  p: "Paragraph",
  h1: "Heading 1",
  h2: "Heading 2",
  h3: "Heading 3",
  h4: "Heading 4",
  h5: "Heading 5",
  h6: "Heading 6",
  a: "Link",
  button: "Button",
  img: "Image",
  input: "Input",
  textarea: "Text Area",
  select: "Select",
  form: "Form",
  label: "Label",
  ul: "List",
  ol: "List",
  li: "List Item",
  table: "Table",
  tr: "Table Row",
  td: "Table Cell",
  th: "Table Header",
  nav: "Navigation",
  header: "Header",
  footer: "Footer",
  main: "Main",
  section: "Section",
  article: "Article",
  aside: "Aside",
  svg: "SVG",
  video: "Video",
  audio: "Audio",
  iframe: "Frame",
};
function Yc(e, t) {
  let n = t?.startsWith("motion.") ? t : e.startsWith("motion.") ? e : null,
    r = !!n,
    o = r ? n.slice(7) : e;
  if (t && !t.startsWith("motion.")) return t;
  let i = (ha && Xc[o]) || o;
  return r ? `Animated ${i}` : i;
}
var V = null,
  P = null,
  an = new Map(),
  Je = new Map(),
  we = new Map(),
  ya = 2147483647,
  ca = ya - 10;
function _r(e, t) {
  if (e.getAttribute("data-zite-id") !== t)
    e.setAttribute("contenteditable", "false");
  else {
    e.setAttribute("contenteditable", "true");
    let r = e.parentElement;
    for (; r;)
      (r.hasAttribute("data-zite-id") &&
        r.getAttribute("data-zite-id") !== t &&
        r.setAttribute("contenteditable", "false"),
        (r = r.parentElement));
  }
}
function Et(e, t) {
  let n = document.querySelectorAll(`[data-zite-id="${e}"]`);
  for (let r of n) Zc(r, t);
}
function Zc(e, t) {
  let n = t.isSelected ? Je : an;
  if (n.has(e)) return;
  let r = document.createElement("div");
  r.classList.add("zite-highlight-overlay");
  let o = getComputedStyle(e).borderRadius,
    i = `${Math.max(parseInt(o) || 0, 4)}px`;
  if (t.isSelected) {
    let a =
      e.getAttribute("contenteditable") === "true" &&
      document.activeElement === e;
    Object.assign(r.style, {
      position: "absolute",
      backgroundColor: "transparent",
      border: "none",
      boxShadow: a ? wr : yr,
      borderRadius: i,
      pointerEvents: "none",
      zIndex: String(ca),
      transition: "opacity 200ms ease-out",
    });
  } else
    Object.assign(r.style, {
      position: "absolute",
      backgroundColor: na,
      border: ra,
      borderRadius: i,
      pointerEvents: "none",
      zIndex: String(ca),
    });
  (Sr(e, r), document.body.appendChild(r), n.set(e, r));
}
function Sr(e, t) {
  let n = e.getBoundingClientRect(),
    r = getComputedStyle(e).borderRadius;
  Object.assign(t.style, {
    top: `${window.scrollY + n.top}px`,
    left: `${window.scrollX + n.left}px`,
    width: `${n.width}px`,
    height: `${n.height}px`,
    borderRadius: `${Math.max(parseInt(r) || 0, 4)}px`,
  });
}
function Me() {
  for (let [e, t] of an.entries()) Sr(e, t);
  for (let [e, t] of Je.entries()) Sr(e, t);
  for (let [e, t] of we.entries()) {
    let n = document.querySelector(`[data-zite-id="${e}"]`);
    n && Sa(n, t);
  }
}
function et() {
  for (let e of an.values()) e.parentNode?.removeChild(e);
  an.clear();
}
function wa() {
  for (let e of Je.values()) e.parentNode?.removeChild(e);
  Je.clear();
}
function ba() {
  (et(), wa());
}
function va(e) {
  let t = e ? "1" : "0";
  for (let n of Je.values()) n.style.opacity = t;
  for (let n of we.values()) n.style.opacity = t;
}
function Ct() {
  for (let [e, t] of Je.entries()) {
    let n =
      e.getAttribute("contenteditable") === "true" &&
      document.activeElement === e;
    t.style.boxShadow = n ? wr : yr;
  }
}
function At(e, t = !1) {
  if (we.has(e)) return;
  let n = document.querySelector(`[data-zite-id="${e}"]`);
  if (!n) return;
  let r = n.getAttribute("data-zite-component"),
    o = n.tagName.toLowerCase(),
    i = Yc(o, r),
    a = t && e !== Cr,
    l = document.createElement("div");
  ((l.className = "zite-element-label"),
    Object.assign(l.style, {
      position: "fixed",
      backgroundColor: oa,
      color: ia,
      fontSize: aa,
      fontFamily:
        "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
      fontWeight: "500",
      padding: la,
      borderRadius: sa,
      pointerEvents: a ? "auto" : "none",
      cursor: a ? "pointer" : "default",
      zIndex: ya,
      whiteSpace: "nowrap",
      boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
      display: "flex",
      alignItems: "center",
      gap: "4px",
      transition: "opacity 200ms ease-out",
    }));
  let s = document.createElement("span");
  if (((s.textContent = i), l.appendChild(s), a)) {
    let c = document.createElement("span");
    ((c.className = "zite-ai-edit-icon"),
      (c.innerHTML = Er ? $a : Ta),
      Object.assign(c.style, {
        display: "flex",
        alignItems: "center",
        lineHeight: "0",
        ...(!Er && { position: "relative", top: "-0.5px" }),
      }),
      l.appendChild(c),
      l.addEventListener("mousedown", (u) => {
        (u.preventDefault(), u.stopPropagation(), xr && xr());
      }));
  }
  (Sa(n, l), document.body.appendChild(l), we.set(e, l));
}
function Sa(e, t) {
  let n = e.getBoundingClientRect();
  n.top < 24
    ? Object.assign(t.style, { top: `${n.top + 4}px`, left: `${n.left + 4}px` })
    : Object.assign(t.style, {
        top: `${n.top - 20 - 4}px`,
        left: `${n.left}px`,
      });
}
function Mr(e) {
  let t = we.get(e);
  (t && t.parentNode && t.parentNode.removeChild(t), we.delete(e));
}
function un() {
  for (let e of we.values()) e.parentNode && e.parentNode.removeChild(e);
  we.clear();
}
function Lr(e) {
  let t = e.target,
    n = t.getAttribute("data-zite-id");
  if (!n && t instanceof SVGElement) {
    let r = t;
    for (; r && !(r instanceof SVGSVGElement);) r = r.parentElement;
    r && (n = r.getAttribute("data-zite-id"));
  }
  if ((n && !cn(n) && (n = null), n !== V)) {
    if (V && V !== n) {
      let r = document.querySelectorAll(`[data-zite-id="${V}"]`);
      for (let o of r) o.removeAttribute("data-zite-highlight");
      V !== P && Mr(V);
    }
    if (n) {
      let r = document.querySelectorAll(`[data-zite-id="${n}"]`);
      for (let o of r) o.setAttribute("data-zite-highlight", "true");
      ((V = n),
        n !== P && (et(), Et(n, { isSelected: !1 })),
        n !== P && At(n, !1));
    }
  }
}
function dn() {
  if (V) {
    let e = document.querySelectorAll(`[data-zite-id="${V}"]`);
    for (let t of e) t.removeAttribute("data-zite-highlight");
    P && P !== V ? (et(), Mr(V)) : P || (et(), un());
  }
  V = null;
}
function xa() {
  dn();
}
function Kc(e) {
  let t = e.filter((r) => r.startsWith("lucide-")).reverse();
  return t.length
    ? t[0].replace("lucide-", "").replace(/([a-z])(\d)/g, "$1-$2")
    : void 0;
}
function ua(e) {
  return Array.prototype.filter
    .call(e.childNodes, (t) => t.nodeType === Node.TEXT_NODE)
    .map((t) => t.textContent)
    .join("");
}
function da(e) {
  let t = [...e.classList];
  return t.includes("lucide") ? Kc(t) : void 0;
}
function Ea(e, t) {
  let { fileName: n, line: r, column: o } = fa(e);
  if (!n) return null;
  let i = ua(t),
    a = window.getComputedStyle(t),
    l = window.getComputedStyle(document.documentElement),
    s = da(t),
    c = document.querySelectorAll(`[data-zite-id="${e}"]`),
    u,
    d;
  if (c.length > 1) {
    u = c.length;
    let f = [
        { key: "textContent", getValue: (g) => ua(g) },
        { key: "lucideIcon", getValue: (g) => da(g) ?? "" },
        { key: "src", getValue: (g) => g.getAttribute("src") || "" },
        { key: "href", getValue: (g) => g.getAttribute("href") || "" },
      ],
      h = [];
    for (let g of f) {
      let p = new Set();
      for (let m of c) p.add(g.getValue(m));
      p.size > 1 && h.push(g.key);
    }
    h.length > 0 && (d = h);
  }
  return {
    id: e,
    fileName: n,
    line: r,
    column: o,
    elementType: t.tagName.toLowerCase(),
    componentName: t.getAttribute("data-zite-component") || void 0,
    elementState: {
      textContent: i,
      className: t.getAttribute("class") || "",
      editable: t.getAttribute("data-zite-editable") === "true",
      textColor: a.color,
      backgroundColor: a.backgroundColor,
      computedFontFamily: a.fontFamily,
      computedTextAlign: a.textAlign,
      computedFontWeight: a.fontWeight,
      computedFontSize: a.fontSize,
      computedFontStyle: a.fontStyle,
      computedTextDecorationLine: a.textDecorationLine,
      computedDisplay: a.display,
      themeFontSans: l.getPropertyValue("--font-sans").trim(),
      themeFontMono: l.getPropertyValue("--font-mono").trim(),
      href: t.getAttribute("href") || void 0,
      src: t.getAttribute("src") || void 0,
      cssText: t.style.cssText,
      lucideIcon: s,
    },
    ...(u ? { instanceCount: u } : {}),
    ...(d ? { mixedContentKeys: d } : {}),
  };
}
var Ca = (e) => (t) => {
  if (!V || !cn(V)) return;
  let n = document.querySelectorAll(`[data-zite-id="${V}"]`),
    r = n[0];
  if (!r) return;
  r.contentEditable || (t.preventDefault(), t.stopPropagation());
  let o = Ea(V, r);
  if (!o) return;
  if ((e.send("debug.click", { element: o }), P)) {
    let a = document.querySelectorAll(`[data-zite-id="${P}"]`);
    for (let l of a) l.setAttribute("data-zite-selected", "false");
  }
  un();
  for (let a of n)
    (a.setAttribute("data-zite-selected", "true"),
      a.removeAttribute("data-zite-highlight"));
  P = V;
  let i = document.querySelectorAll('[data-zite-editable="true"]');
  for (let a of i) _r(a, P);
  ((document.body.style.cursor = ""),
    et(),
    wa(),
    Et(P, { isSelected: !0 }),
    At(P, !0));
};
function be(e) {
  (e.preventDefault(), e.stopPropagation());
}
function kr() {
  let e = document.querySelectorAll('[data-zite-selected="true"]');
  for (let n of e)
    (n.setAttribute("data-zite-selected", "false"),
      n.removeAttribute("data-zite-highlight"));
  P = null;
  let t = document.querySelectorAll('[data-zite-editable="true"]');
  for (let n of t) n.setAttribute("contenteditable", "false");
  ((document.body.style.cursor = "pointer"), ba(), un());
}
function Aa(e, t) {
  if (!ma) return;
  let n = document.querySelectorAll(
    "[data-zite-highlight], [data-zite-selected]",
  );
  for (let a of n)
    (a.removeAttribute("data-zite-highlight"),
      a.setAttribute("data-zite-selected", "false"));
  ((V = null), (P = null), ba(), un());
  let r = document.querySelectorAll('[data-zite-editable="true"]');
  for (let a of r) a.setAttribute("contenteditable", "false");
  if (!e || !cn(e)) return;
  let o = document.querySelectorAll(`[data-zite-id="${e}"]`);
  if (!o.length) return;
  let i = o[0];
  if (i && t) {
    let a = Ea(e, i);
    a && t.send("debug.click", { element: a });
  }
  for (let a of o) a.setAttribute("data-zite-selected", "true");
  ((P = e), i.scrollIntoView({ behavior: "smooth", block: "center" }));
  for (let a of r) _r(a, P);
  ((document.body.style.cursor = ""), Et(e, { isSelected: !0 }), At(e, !0));
}
async function Tr(e) {
  for (let [t, n] of Object.entries(e)) {
    let r = document.querySelectorAll(`[data-zite-id="${t}"]`);
    for (let o of r)
      if (
        (n.style !== void 0 && (o.style.cssText = n.style),
        n.textContent !== void 0 &&
          document.activeElement !== o &&
          (o.textContent = n.textContent),
        n.href !== void 0 && o.setAttribute("href", n.href),
        n.src !== void 0 && o.setAttribute("src", n.src),
        n.lucideIcon !== void 0)
      ) {
        let i = await fetch(
            `https://cdn.jsdelivr.net/npm/lucide-static/icons/${n.lucideIcon}.svg`,
          ).then((f) => f.text()),
          s = new DOMParser().parseFromString(
            i,
            "image/svg+xml",
          ).documentElement,
          c = o.getAttribute("class"),
          u = o.getAttribute("id"),
          d = {};
        for (
          Array.from(o.attributes).forEach((f) => {
            f.name.startsWith("data-") && (d[f.name] = f.value);
          });
          o.firstChild;
        )
          o.removeChild(o.firstChild);
        if (
          (Array.from(s.attributes).forEach((f) => {
            f.name !== "xmlns" &&
              f.name !== "version" &&
              o.setAttribute(f.name, f.value);
          }),
          c)
        ) {
          let f = c.split(" ").filter((h) => !h.startsWith("lucide"));
          for (let h of f) o.classList.add(h);
        }
        for (
          u && o.setAttribute("id", u),
            Object.entries(d).forEach(([f, h]) => {
              o.setAttribute(f, h);
            });
          s.firstChild;
        )
          o.appendChild(s.firstChild);
      }
  }
  Me();
}
function _a(e) {
  for (let t of e) {
    let n = document.querySelectorAll(`[data-zite-id="${t}"]`);
    for (let r of n)
      ((r.dataset.ziteOriginalDisplay = r.style.display || ""),
        (r.dataset.ziteHiddenId = t),
        (r.style.display = "none"));
  }
  Me();
}
function Ma(e) {
  for (let t of e) {
    let n = document.querySelectorAll(`[data-zite-id="${t}"]`);
    for (let r of n) {
      let o = r.dataset.ziteOriginalDisplay;
      (o !== void 0
        ? ((r.style.display = o), delete r.dataset.ziteOriginalDisplay)
        : (r.style.display = ""),
        delete r.dataset.ziteHiddenId);
    }
  }
  Me();
}
function Qc() {
  let e = document.querySelectorAll("[data-zite-hidden-id]");
  for (let t of e) {
    let n = t.dataset.ziteHiddenId,
      r = t.getAttribute("data-zite-id");
    if (n !== r) {
      let o = t.dataset.ziteOriginalDisplay;
      ((t.style.display = o !== void 0 ? o : ""),
        delete t.dataset.ziteOriginalDisplay,
        delete t.dataset.ziteHiddenId);
    }
  }
}
function La(e) {
  if (P) return;
  let t = document.querySelectorAll(`[data-zite-id="${e}"]`);
  if (!t.length) return;
  for (let r of t) r.setAttribute("data-zite-selected", "true");
  P = e;
  let n = document.querySelectorAll('[data-zite-editable="true"]');
  for (let r of n) _r(r, P);
  ((document.body.style.cursor = ""), Et(e, { isSelected: !0 }), At(e, !0));
}
function ka() {
  if (!P) return;
  let e = document.querySelectorAll(`[data-zite-id="${P}"]`);
  for (let t of e)
    if (t.getAttribute("contenteditable") === "true") {
      t.focus();
      let n = window.getSelection(),
        r = document.createRange();
      n && (r.selectNodeContents(t), n.removeAllRanges(), n.addRange(r));
    }
}
var Jc = [
  "flex",
  "grid",
  "block",
  "inline",
  "hidden",
  "absolute",
  "relative",
  "fixed",
  "sticky",
  "static",
  "w-",
  "h-",
  "min-",
  "max-",
  "p-",
  "px-",
  "py-",
  "pt-",
  "pb-",
  "pl-",
  "pr-",
  "m-",
  "mx-",
  "my-",
  "mt-",
  "mb-",
  "ml-",
  "mr-",
  "gap-",
  "space-",
  "text-",
  "font-",
  "bg-",
  "border",
  "rounded",
  "shadow",
  "opacity-",
  "overflow",
  "z-",
  "top-",
  "bottom-",
  "left-",
  "right-",
  "inset-",
  "items-",
  "justify-",
  "self-",
  "place-",
  "order-",
  "col-",
  "row-",
  "transform",
  "transition",
  "duration-",
  "ease-",
  "delay-",
  "animate-",
  "cursor-",
  "select-",
  "resize",
  "appearance-",
  "outline",
  "ring",
  "fill-",
  "stroke-",
  "sr-",
  "not-",
  "group",
  "peer",
  "dark:",
  "hover:",
  "focus:",
  "active:",
  "disabled:",
  "first:",
  "last:",
  "odd:",
  "even:",
  "sm:",
  "md:",
  "lg:",
  "xl:",
  "2xl:",
  "shrink",
  "grow",
  "basis-",
  "truncate",
  "break-",
  "whitespace-",
  "leading-",
  "tracking-",
  "align-",
  "decoration-",
  "underline",
  "line-through",
  "no-underline",
  "uppercase",
  "lowercase",
  "capitalize",
  "normal-case",
  "italic",
  "not-italic",
  "antialiased",
  "subpixel-antialiased",
  "ordinal",
  "slashed-zero",
  "lining-nums",
  "oldstyle-nums",
  "proportional-nums",
  "tabular-nums",
  "diagonal-fractions",
  "stacked-fractions",
  "list-",
  "aspect-",
  "container",
  "object-",
  "overscroll-",
  "scroll-",
  "snap-",
  "touch-",
  "will-change-",
  "content-",
  "from-",
  "via-",
  "to-",
  "gradient-",
  "bg-clip-",
  "bg-origin-",
  "mix-blend-",
  "bg-blend-",
  "filter",
  "blur",
  "brightness-",
  "contrast-",
  "drop-shadow",
  "grayscale",
  "hue-rotate-",
  "invert",
  "saturate-",
  "sepia",
  "backdrop-",
  "table-",
  "caption-",
  "columns-",
  "break-",
  "auto-",
  "pointer-events-",
  "visibility-",
  "isolate",
  "isolation-",
  "float-",
  "clear-",
  "box-",
  "display-",
  "accent-",
  "caret-",
  "scroll-",
  "divide-",
];
function eu(e) {
  return Jc.some(
    (t) => e.startsWith(t) || e === t.replace("-", "") || e.includes(":"),
  );
}
function br(e) {
  let t = Array.prototype.filter
      .call(e.childNodes, (l) => l.nodeType === Node.TEXT_NODE)
      .map((l) => l.textContent?.trim())
      .filter(Boolean)
      .join(" ")
      .trim(),
    n = t.slice(0, 25);
  if (n && n.length > 1) return `"${n}${t.length > 25 ? "..." : ""}"`;
  let r = [...e.classList];
  if (r.includes("lucide")) return "Icon";
  let o = r.filter(
    (l) =>
      !l.startsWith("data-") && !l.includes("zite") && !eu(l) && l.length > 1,
  );
  if (o.length > 0) return o[0];
  let i = e.tagName.toLowerCase(),
    a = 25;
  if (i === "button") {
    let l = e.textContent?.trim() || "";
    if (l) return `"${l.slice(0, a)}${l.length > a ? "..." : ""}"`;
  }
  if (i === "a") {
    let l = e.textContent?.trim() || "";
    if (l) return `"${l.slice(0, a)}${l.length > a ? "..." : ""}"`;
  }
  if (i === "img") {
    let l = e.getAttribute("alt");
    return l ? (l.length > a ? l.slice(0, a) + "..." : l) : "image";
  }
  if (i === "input") {
    let l = e.getAttribute("type") || "text",
      s = e.getAttribute("placeholder");
    return s ? (s.length > a ? s.slice(0, a) + "..." : s) : l;
  }
  return "";
}
function fn() {
  let e = new Set(),
    t = 150,
    n = 0,
    r = new Map(),
    o = document.querySelectorAll("[data-zite-id]");
  for (let u of o) {
    let d = u.getAttribute("data-zite-id");
    d && r.set(d, (r.get(d) || 0) + 1);
  }
  function i(u, d, f) {
    if (n >= t) return null;
    let h = u.getAttribute("data-zite-id"),
      g = (h && r.get(h)) || 1,
      p = Math.max(f, g),
      m = [];
    for (let y of u.children) {
      if (n >= t) break;
      let b = i(y, d + (h ? 1 : 0), p);
      b && m.push(b);
    }
    if (h && !e.has(h) && !cn(h)) return m.length === 1 ? m[0] : null;
    if (h && !e.has(h)) {
      (e.add(h), n++);
      let y = u.getAttribute("data-zite-component") || void 0,
        b = g > 1 && g > f,
        v;
      if (g > 1) {
        let w = document.querySelectorAll(`[data-zite-id="${h}"]`),
          x = new Set();
        for (let A of w) x.add(br(A));
        v = x.size === 1 ? [...x][0] : "";
      } else v = br(u);
      return {
        id: h,
        tagName: u.tagName.toLowerCase(),
        componentName: y,
        label: v,
        children: m,
        depth: d,
        ...(b ? { instanceCount: g } : {}),
      };
    }
    return m.length > 0 && m.length === 1 ? m[0] : null;
  }
  let a = [];
  for (let u of document.body.children) {
    let d = i(u, 0, 1);
    d && a.push(d);
  }
  function l(u) {
    let d = [],
      f = u.getAttribute("data-zite-id");
    if (f && !e.has(f) && n < t) {
      (e.add(f), n++);
      let h = [];
      for (let g of u.children) h.push(...l(g));
      d.push({
        id: f,
        tagName: u.tagName.toLowerCase(),
        label: br(u),
        children: h,
        depth: 0,
      });
    } else for (let h of u.children) d.push(...l(h));
    return d;
  }
  for (let u of document.body.children) {
    let d = l(u);
    for (let f of d) a.some((h) => h.id === f.id) || a.push(f);
  }
  let s = {
    id: Cr,
    tagName: "App",
    componentName: "App",
    label: "",
    children: a,
    depth: 0,
  };
  function c(u, d) {
    for (let f of u)
      ((f.depth += d), f.children.length > 0 && c(f.children, d));
  }
  return (c(a, 1), [s]);
}
function hn() {
  if (!P) return null;
  let e = document.querySelector(`[data-zite-id="${P}"]`);
  if (!e) return null;
  let t = e.getBoundingClientRect();
  return {
    rect: {
      top: t.top,
      left: t.left,
      bottom: t.bottom,
      right: t.right,
      width: t.width,
      height: t.height,
    },
    scrollX: window.scrollX,
    scrollY: window.scrollY,
  };
}
var xr = null;
function mn(e) {
  xr = e;
}
var Er = !1,
  Ta =
    '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>',
  $a =
    '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';
function $r(e) {
  Er = e;
  for (let t of we.values()) {
    let n = t.querySelector(".zite-ai-edit-icon");
    n && (n.innerHTML = e ? $a : Ta);
  }
}
var St = null,
  xt = null,
  Qe = null,
  ln = null;
function Ra(e) {
  return JSON.stringify(
    e.map(function t(n) {
      return {
        id: n.id,
        tagName: n.tagName,
        componentName: n.componentName,
        label: n.label,
        children: n.children.map(t),
      };
    }),
  );
}
var sn = null;
function tu() {
  if (!sn) return;
  let e = fn(),
    t = Ra(e);
  t !== ln && ((ln = t), sn(e));
}
function Oa(e) {
  (Rr(), (sn = e));
  let t = fn();
  ((ln = Ra(t)),
    (xt = new MutationObserver(() => {
      (Qe && clearTimeout(Qe),
        (Qe = setTimeout(() => {
          (Qc(), tu());
        }, 100)));
    })),
    xt.observe(document.body, {
      childList: !0,
      subtree: !0,
      attributes: !0,
      attributeFilter: ["data-zite-id", "data-zite-component", "class"],
    }));
}
function Rr() {
  (Qe && (clearTimeout(Qe), (Qe = null)),
    xt && (xt.disconnect(), (xt = null)),
    (sn = null),
    (ln = null));
}
function Ia(e) {
  if (St) {
    let t = document.querySelectorAll(`[data-zite-id="${St}"]`);
    for (let n of t)
      n.getAttribute("data-zite-selected") !== "true" &&
        n.removeAttribute("data-zite-highlight");
    St !== P && (et(), Mr(St));
  }
  if (((St = e), e)) {
    let t = document.querySelectorAll(`[data-zite-id="${e}"]`);
    for (let n of t) n.setAttribute("data-zite-highlight", "true");
    (Et(e, { isSelected: !1 }), e !== P && At(e, !1));
  }
}
function Na() {
  let e = document.createElement("style");
  ((e.textContent = `
    [contenteditable] {
      position: relative;
      white-space: pre-wrap;
      cursor: text;
    }

    [contenteditable]:focus {
      outline: none;
    }

    /* Re-enable pointer events on SVGs with zite-id so they can be selected in the editor */
    svg[data-zite-id] {
      pointer-events: auto !important;
    }`),
    document.head.appendChild(e));
}
function nu(e) {
  let t = document.createElement("style");
  ((t.textContent = `
    .branding-pill {
        display: flex;
        font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
        align-items: center;
        border-radius: 45.02px;
        box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
        overflow: visible;
        margin-bottom: 2px;
        margin-left: 1px;
        margin-right: 1px;
        padding-left: 1px;
        padding-right: 14px;
        transition: all 150ms;
        cursor: pointer;
        background-color: white;
        border: 1px solid #ccc;
        position: relative;
    }
    .branding-pill:hover {
        box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2), 0 0 0 2px #FFC738;
        border-color: #FFC738;
    }
    .branding-pill-text {
        display: flex;
        align-items: center;
        margin-left: 9px;
        padding-top: 7px;
        padding-bottom: 7px;
    }
    .branding-pill-made-with {
        margin-left: 6px;
        margin-right: 5px;
        font-size: 12px;
        color: #777;
    }
    .branding-close {
        position: absolute;
        top: -8px;
        right: -8px;
        width: 20px;
        height: 20px;
        background-color: #f0f0f0;
        border: 1px solid #ccc;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        color: #777;
        cursor: pointer;
        opacity: 0;
        transition: opacity 150ms;
        z-index: 10000;
    }
    .branding-pill:hover .branding-close {
        opacity: 1;
    }
    .branding-close:hover {
        background-color: #e0e0e0;
        color: #555;
    }
`),
    document.head.appendChild(t));
  let n = document.createElement("div");
  Object.assign(n.style, {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    paddingBottom: "0",
    paddingTop: "2px",
    position: "fixed",
    bottom: "25px",
    right: "25px",
    backgroundColor: "transparent",
    zIndex: 9999,
  });
  let r = document.createElement("a");
  ((r.target = "_blank"),
    (r.rel = "noreferrer"),
    (r.href = "https://zite.com"),
    (r.className = "branding-pill"),
    e &&
      r.addEventListener("click", (c) => {
        (c.preventDefault(), e.send("branding.click"));
      }));
  let o = document.createElement("div");
  ((o.className = "branding-close"),
    (o.textContent = "\u2715"),
    o.addEventListener("click", (c) => {
      (c.preventDefault(), c.stopPropagation(), (n.style.display = "none"));
    }));
  let i = document.createElement("div");
  i.className = "branding-pill-text";
  let a = document.createElement("div");
  a.innerHTML = uo;
  let l = document.createElement("div");
  ((l.textContent = "Made with"), (l.className = "branding-pill-made-with"));
  let s = document.createElement("div");
  ((s.innerHTML = fo),
    i.appendChild(a),
    i.appendChild(l),
    i.appendChild(s),
    r.appendChild(i),
    r.appendChild(o),
    n.appendChild(r),
    document.body.appendChild(n));
}
async function Or(e) {
  (window.__ziteBranding || window.location.search.includes("branding")) &&
    nu(e);
}
var ru = "root",
  ou = 200,
  iu = 100,
  au = [
    "react",
    "React",
    "facebook.github.io/react",
    "reactjs.org",
    "Cannot read",
    "undefined is not an object",
    "is not a function",
    "Invalid hook call",
  ];
function lu(e) {
  let t = `${e.message}
${e.stack || ""}`;
  return au.some((n) => t.includes(n));
}
function Pa(e) {
  let t = document.getElementById(ru);
  if (!t) {
    console.info(
      "[zite/app-runtime] skipping crash reporting: missing #root element",
    );
    return;
  }
  let r = t.childElementCount > 0,
    o = !1,
    i = null;
  new MutationObserver((l) => {
    for (let s of l)
      s.type === "childList" &&
        (s.addedNodes.length > 0 &&
          t.childElementCount > 0 &&
          ((r = !0),
          i && (clearTimeout(i), (i = null)),
          o &&
            (console.log("[zite/app-runtime] React app recovered from crash"),
            (o = !1))),
        r &&
          !o &&
          t.childElementCount === 0 &&
          s.removedNodes.length > 0 &&
          (i && clearTimeout(i),
          (i = window.setTimeout(() => {
            if (t.childElementCount === 0) {
              let c = Date.now(),
                u = gt.find((d) => lu(d) && c - d.timestamp < ou);
              u &&
                (e.send("crash", { message: u.message, stack: u.stack }),
                (o = !0));
            }
            i = null;
          }, iu))));
  }).observe(t, { childList: !0 });
}
var Fa = () => {
  document.body.addEventListener("click", (e) => {
    if (e.target instanceof HTMLAnchorElement)
      try {
        let { origin: t } = new URL(e.target.href);
        t !== location.origin &&
          (window.open(e.target.href), e.preventDefault());
      } catch {}
  });
};
async function Hl() {
  return (
    await new Promise((e) => {
      document.readyState === "loading"
        ? window.addEventListener("DOMContentLoaded", () => e())
        : e();
    }),
    !0
  );
}
async function Wl(e, t, n) {
  let r = new URL(e);
  r.searchParams.set("flowPublicIdentifier", t);
  let o = new URLSearchParams(window.location.search),
    i = window._ziteUsageToken || o.get(ze.USAGE_TOKEN_QUERY_PARAM);
  (i && r.searchParams.set(ze.USAGE_TOKEN_QUERY_PARAM, i),
    r.searchParams.set("redirectUrl", n),
    (window.location.href = r.toString()));
}
async function lh() {
  if (
    ((window.__ziteAllowAiFix =
      window.location.hostname.startsWith("zite-editor-") || te),
    window.location.search.includes("zite-dev"))
  ) {
    await import("http://localhost:2500/runtime/app-runtime.js");
    return;
  }
  if (window.top !== window.self) {
    let e = (0, ze.createChannel)(window.parent);
    e.on("refresh", () => {
      location.reload();
    });
    let t = Ca(e),
      n = (u) => {
        (t(u),
          requestAnimationFrame(() => {
            let d = hn();
            e.send("debugging.elementPosition", d);
          }));
      },
      r = (u) => {
        let d = u.target,
          f = d.getAttribute("data-zite-id");
        !f ||
          !d.textContent ||
          e.send("debug.edit", { id: f, textContent: d.textContent });
      },
      o = (u) => {
        let { ctrlKey: d, metaKey: f, key: h, shiftKey: g } = u;
        if (
          u.currentTarget &&
          ((d || f) &&
            ["b", "i", "u"].includes(h) &&
            (u.preventDefault(), u.stopPropagation()),
          h === "Enter" && !g)
        ) {
          (u.preventDefault(), document.execCommand("insertLineBreak"));
          let p = new InputEvent("input", { bubbles: !0, cancelable: !0 });
          u.currentTarget.dispatchEvent(p);
        }
      };
    document.addEventListener("paste", (u) => {
      if (!u.target.isContentEditable) return;
      u.preventDefault();
      let f = u.clipboardData?.getData("text/plain");
      document.execCommand("insertText", !1, f);
    });
    let i = null,
      a = () => {
        (i && clearTimeout(i),
          (i = setTimeout(() => {
            let u = hn();
            e.send("debugging.elementPosition", u);
          }, 50)));
      },
      l = () => {
        if ((Ar(!0), te)) {
          (document.addEventListener("mouseover", Lr),
            document.addEventListener("mouseout", dn),
            document.addEventListener("click", n, !0),
            document.addEventListener("click", be, !0),
            document.addEventListener("submit", be, !0),
            document.addEventListener("touchstart", be, !0),
            document.addEventListener("touchend", be, !0),
            document.addEventListener("scroll", Me),
            window.addEventListener("resize", Me),
            document.addEventListener("focusin", Ct),
            document.addEventListener("focusout", Ct),
            document.addEventListener("scroll", a),
            window.addEventListener("resize", a),
            (document.body.style.cursor = "pointer"));
          let u = document.querySelectorAll('[data-zite-editable="true"]');
          for (let d of u)
            (d.setAttribute("contenteditable", "false"),
              d.addEventListener("mousedown", n),
              d.addEventListener("input", r),
              d.addEventListener("keydown", o));
          (Oa((d) => {
            e.send("debugging.elementTree", { tree: d });
          }),
            mn(() => {
              e.send("debugging.openAIEdit");
            }));
        }
      };
    (e.on("debugging.enable", ({ translateTagNames: u, editableFiles: d }) => {
      (ga(u), d && pa(d), l());
    }),
      e.on("debugging.disable", () => {
        if ((Ar(!1), te)) {
          (document.removeEventListener("mouseover", Lr),
            document.removeEventListener("mouseout", dn),
            document.removeEventListener("click", n, !0),
            document.removeEventListener("click", be, !0),
            document.removeEventListener("submit", be, !0),
            document.removeEventListener("touchstart", be, !0),
            document.removeEventListener("touchend", be, !0),
            document.removeEventListener("scroll", Me),
            window.removeEventListener("resize", Me),
            document.removeEventListener("focusin", Ct),
            document.removeEventListener("focusout", Ct),
            document.removeEventListener("scroll", a),
            window.removeEventListener("resize", a),
            mn(null),
            $r(!1),
            kr(),
            xa(),
            Rr(),
            (document.body.style.cursor = ""));
          let u = document.querySelectorAll('[data-zite-editable="true"]');
          for (let d of u)
            (d.removeAttribute("contenteditable"),
              d.removeEventListener("mousedown", n),
              d.removeEventListener("input", r),
              d.removeEventListener("keydown", o));
        }
      }),
      document.addEventListener("keydown", (u) => {
        (u.key === "Escape" && e.send("debugging.escape"),
          u.key === "s" &&
            (u.metaKey || u.ctrlKey) &&
            (u.preventDefault(), e.send("debugging.save")));
      }),
      e.on("debugging.deselect", () => {
        kr();
      }),
      e.on("debugging.apply", ({ edits: u }) => {
        Tr(u);
      }),
      e.on("debugging.hideElements", ({ ids: u }) => {
        _a(u);
      }),
      e.on("debugging.showElements", ({ ids: u }) => {
        Ma(u);
      }),
      e.on("debugging.setOverlayVisibility", ({ visible: u }) => {
        va(u);
      }),
      e.on("debugging.getElementTree", () => {
        let u = fn();
        e.send("debugging.elementTree", { tree: u });
      }),
      e.on("debugging.highlightElement", ({ id: u }) => {
        Ia(u);
      }),
      e.on("debugging.selectElement", ({ id: u }) => {
        Aa(u, e);
      }));
    let s = null,
      c = null;
    (e.on("theme.apply", ({ cssVariables: u, fontUrl: d }) => {
      if (
        (s && (s.remove(), (s = null)),
        d &&
          (!c || c.href !== d) &&
          (c && (c.remove(), (c = null)),
          (c = document.createElement("link")),
          (c.id = "zite-preview-fonts"),
          (c.rel = "stylesheet"),
          (c.crossOrigin = "anonymous"),
          (c.href = d),
          document.head.appendChild(c)),
        !u)
      )
        return;
      ((s = document.createElement("style")), (s.id = "zite-theme-preview"));
      let f = `:root {
${Object.entries(u).map(([h, g]) => `  ${h}: ${g} !important;`).join(`
`)}
}`;
      ((s.textContent = f), document.head.appendChild(s));
    }),
      e.on(
        "zite.init",
        ({
          debug: u,
          id: d,
          edits: f,
          usageToken: h,
          authUrl: g,
          appPublicIdentifier: p,
          redirectUrl: m,
          storedCurrentPath: y,
          shouldRestorePath: b,
        }) => {
          (console.info("[zite/app-runtime] received zite.init"),
            b &&
              y &&
              y !== document.location.pathname &&
              !g &&
              (document.location.pathname = y),
            u && l(),
            d && La(d),
            f && Tr(f),
            h && !window._ziteUsageToken && (window._ziteUsageToken = h),
            g && p && m && Wl(g, p, m));
        },
      ),
      e.on("navigation.back", () => {
        history.back();
      }),
      e.on("navigation.forward", () => {
        history.forward();
      }),
      e.on("navigation.path", (u) => {
        document.location.pathname = u.path;
      }),
      e.on("debugging.selectText", () => {
        ka();
      }),
      e.on("debugging.getElementPosition", () => {
        let u = hn();
        e.send("debugging.elementPosition", u);
      }),
      mn(() => {
        e.send("debugging.openAIEdit");
      }),
      e.on("debugging.setAIEditOpen", ({ open: u }) => {
        $r(u);
      }),
      mo(e),
      Ti(e),
      ta(e),
      Na(),
      go(),
      e.on("screenshot.capture", async () => {
        let { captureScreenshot: u } = await Promise.resolve().then(
          () => (Dl(), zl),
        );
        return await u();
      }),
      e.on("navigation.auth", (u) => {
        Wl(u.authUrl, u.appPublicIdentifier, u.redirectUrl);
      }),
      e.start(),
      Hl().then(() => {
        (console.info("[zite/app-runtime] sent ready"),
          e.send("ready"),
          Pa(e),
          Or(e),
          Fa(),
          window.__ziteAnalytics?.enabled && Pn());
      }),
      window.addEventListener("message", (u) => {
        if (u.source === window.parent && u.data?.type === "auth.sync") {
          let { token: d } = u.data.data,
            f = localStorage.getItem("zite.auth.token");
          (d
            ? localStorage.setItem("zite.auth.token", d)
            : localStorage.removeItem("zite.auth.token"),
            d !== f && window.dispatchEvent(new CustomEvent("zite:auth-sync")),
            u.source &&
              u.source !== window &&
              u.source.postMessage({ type: "auth.ack" }, "*"));
        }
      }),
      console.info("[zite/app-runtime] initialized"));
  } else
    (Li(),
      Hl().then(() => {
        (Or(), window.__ziteAnalytics?.enabled && Pn());
      }));
}
lh();
var lt = new URLSearchParams(window.location.search),
  Bl = lt.get("usageToken");
Bl && (window._ziteUsageToken = Bl);
var ql = lt.get("isInternalMode");
ql !== null && (window._ziteIsInternalMode = ql === "true");
var Ul = lt.get("ziteAuthToken");
if (Ul) {
  try {
    localStorage.setItem("zite.auth.token", Ul);
  } catch {}
  try {
    let e = new URL(window.location.href);
    (e.searchParams.delete("ziteAuthToken"),
      history.replaceState(null, "", e.href));
  } catch {}
} else if (
  lt.get("usageToken") &&
  lt.get(ze.ZITE_EDITOR_EMBED_QUERY_PARAM) === "true" &&
  !lt.get("ziteAuthToken")
)
  try {
    localStorage.removeItem("zite.auth.token");
  } catch {}
