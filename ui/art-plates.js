
(() => {
  'use strict';
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const KEBAB_ATTRS = {
    className: 'class',
    strokeWidth: 'stroke-width',
    strokeDasharray: 'stroke-dasharray',
    strokeDashoffset: 'stroke-dashoffset',
    strokeLinecap: 'stroke-linecap',
    strokeLinejoin: 'stroke-linejoin',
    strokeMiterlimit: 'stroke-miterlimit',
    strokeOpacity: 'stroke-opacity',
    fillOpacity: 'fill-opacity',
    fillRule: 'fill-rule',
    clipRule: 'clip-rule',
    stopColor: 'stop-color',
    stopOpacity: 'stop-opacity',
    textAnchor: 'text-anchor',
    fontSize: 'font-size',
    fontFamily: 'font-family',
    fontWeight: 'font-weight',
    fontStyle: 'font-style',
    letterSpacing: 'letter-spacing',
    dominantBaseline: 'dominant-baseline',
    alignmentBaseline: 'alignment-baseline',
    vectorEffect: 'vector-effect',
    clipPath: 'clip-path',
    mixBlendMode: 'mix-blend-mode',
    markerEnd: 'marker-end',
    markerStart: 'marker-start',
    markerMid: 'marker-mid',
    paintOrder: 'paint-order',
  };

  function applyStyle(node, style) {
    if (!style) return;
    if (typeof style === 'string') {
      node.setAttribute('style', style);
      return;
    }
    for (const k of Object.keys(style)) {
      const v = style[k];
      if (v === undefined || v === null) continue;
      if (k.startsWith('--')) {
        node.style.setProperty(k, String(v));
      } else {
        const cssProp = k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());
        node.style.setProperty(cssProp, String(v));
      }
    }
  }

  function appendChild(node, child) {
    if (child === null || child === undefined || child === false || child === true) return;
    if (Array.isArray(child)) {
      for (const c of child) appendChild(node, c);
      return;
    }
    if (typeof child === 'string' || typeof child === 'number') {
      node.appendChild(document.createTextNode(String(child)));
      return;
    }
    if (child.nodeType) {
      node.appendChild(child);
      return;
    }
  }

  function __h(type, props, ...children) {
    if (typeof type === 'function') {
      const flat = [];
      for (const c of children) {
        if (Array.isArray(c)) {
          for (const x of c) {
            if (Array.isArray(x)) flat.push(...x);
            else flat.push(x);
          }
        } else flat.push(c);
      }
      return type(Object.assign({}, props || {}, { children: flat }));
    }
    const node = document.createElementNS(SVG_NS, type);
    if (props) {
      for (const key of Object.keys(props)) {
        if (key === 'key' || key === 'children') continue;
        const val = props[key];
        if (val === null || val === undefined || val === false) continue;
        if (key === 'style') {
          applyStyle(node, val);
          continue;
        }
        if (key === 'className') {
          node.setAttribute('class', String(val));
          continue;
        }
        const attr = KEBAB_ATTRS[key] || key;
        node.setAttribute(attr, String(val));
      }
    }
    for (const c of children) appendChild(node, c);
    return node;
  }

  function useMemo(fn) {
    return fn();
  }

  function loc(ru, uk, en) {
    return { ru, uk, en };
  }

  function PlateFrame() {
    return __h('g',
      { stroke: 'var(--muted)', strokeWidth: '0.6', opacity: '0.38', fill: 'none', 'aria-hidden': 'true' },
      __h('path', { d: 'M8 18 V8 H18' }),
      __h('path', { d: 'M222 8 H232 V18' }),
      __h('path', { d: 'M232 130 V140 H222' }),
      __h('path', { d: 'M18 140 H8 V130' }),
      __h('circle', { cx: '13', cy: '13', r: '0.9', fill: 'var(--accent)', stroke: 'none', className: 'art-pulse-soft' }),
      __h('circle', { cx: '227', cy: '13', r: '0.9', fill: 'var(--accent)', stroke: 'none', className: 'art-pulse-soft' }),
      __h('circle', { cx: '227', cy: '135', r: '0.9', fill: 'var(--accent)', stroke: 'none', className: 'art-pulse-soft' }),
      __h('circle', { cx: '13', cy: '135', r: '0.9', fill: 'var(--accent)', stroke: 'none', className: 'art-pulse-soft' })
    );
  }

  function OrbitingBody(props) {
    const cx = props.cx;
    const cy = props.cy;
    const rx = props.rx;
    const ry = props.ry;
    const angle = props.angle || 0;
    const duration = props.duration;
    const delay = props.delay || 0;
    const reverse = !!props.reverse;
    const childList = Array.isArray(props.children) ? props.children : [props.children];
    const dir = reverse ? 'reverse' : 'normal';
    const xStyle = {
      '--rx': rx + 'px',
      '--orbit-dur': duration + 's',
      '--orbit-delay': delay + 's',
      '--orbit-dir': dir,
    };
    const yStyle = {
      '--ry': ry + 'px',
      '--orbit-dur': duration + 's',
      '--orbit-delay': delay + 's',
      '--orbit-dir': dir,
    };
    const transform = 'translate(' + cx + ', ' + cy + ')' + (angle ? ' rotate(' + angle + ')' : '');
    return __h('g', { transform },
      __h('g', { className: 'art-orbit-x', style: xStyle },
        __h('g', { className: 'art-orbit-y', style: yStyle }, ...childList)
      )
    );
  }

// === mathPlates.tsx ===
function MathGoldenSpiral({ uid }) {
    return __h("g", null, __h("defs", null, __h("radialGradient", {
        id: `${uid}-g`,
        cx: "58%",
        cy: "48%",
        r: "55%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--accent)",
        stopOpacity: "0.24"
    }), __h("stop", {
        offset: "55%",
        stopColor: "var(--highlight)",
        stopOpacity: "0.06"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--accent)",
        stopOpacity: "0"
    }))), __h("rect", {
        x: "0",
        y: "0",
        width: "240",
        height: "148",
        fill: `url(#${uid}-g)`
    }), __h("g", {
        className: "art-spin-slow",
        style: {
            transformOrigin: '120px 74px'
        }
    }, __h("circle", {
        cx: "120",
        cy: "74",
        r: "56",
        fill: "none",
        stroke: "var(--muted)",
        strokeWidth: "0.6",
        strokeDasharray: "3 5",
        opacity: "0.42",
        className: "art-dash-flow"
    }), __h("circle", {
        cx: "176",
        cy: "74",
        r: "2",
        fill: "var(--highlight)",
        opacity: "0.85"
    })), __h("line", {
        x1: "22",
        y1: "74",
        x2: "218",
        y2: "74",
        stroke: "var(--muted)",
        strokeWidth: "0.4",
        opacity: "0.25"
    }), __h("line", {
        x1: "120",
        y1: "14",
        x2: "120",
        y2: "134",
        stroke: "var(--muted)",
        strokeWidth: "0.4",
        opacity: "0.25"
    }), __h("g", {
        transform: "translate(36, 22)",
        fill: "none",
        stroke: "var(--muted)",
        strokeWidth: "0.75",
        opacity: "0.48"
    }, __h("rect", {
        x: "0",
        y: "0",
        width: "168",
        height: "104",
        rx: "1"
    }), __h("line", {
        x1: "104",
        y1: "0",
        x2: "104",
        y2: "104"
    }), __h("line", {
        x1: "104",
        y1: "64",
        x2: "168",
        y2: "64"
    }), __h("line", {
        x1: "128",
        y1: "64",
        x2: "128",
        y2: "104"
    }), __h("line", {
        x1: "104",
        y1: "80",
        x2: "128",
        y2: "80"
    }), __h("line", {
        x1: "120",
        y1: "64",
        x2: "120",
        y2: "80"
    }), __h("line", {
        x1: "120",
        y1: "72",
        x2: "128",
        y2: "72"
    })), __h("g", {
        transform: "translate(36, 22)"
    }, __h("path", {
        d: "M 0 104 A 104 104 0 0 1 104 0 A 64 64 0 0 1 168 64 A 40 40 0 0 1 128 104 A 24 24 0 0 1 104 80 A 16 16 0 0 1 120 64 A 8 8 0 0 1 128 72",
        fill: "none",
        stroke: "var(--accent)",
        strokeWidth: "2.1",
        strokeLinecap: "round"
    }), __h("path", {
        d: "M 0 104 A 104 104 0 0 1 104 0 A 64 64 0 0 1 168 64 A 40 40 0 0 1 128 104 A 24 24 0 0 1 104 80",
        fill: "none",
        stroke: "var(--highlight)",
        strokeWidth: "1.2",
        strokeDasharray: "4 4",
        className: "art-dash-flow",
        opacity: "0.88"
    }), __h("circle", {
        cx: "121",
        cy: "73",
        r: "5",
        fill: "var(--accent)",
        opacity: "0.24",
        className: "art-pulse-soft"
    }), __h("circle", {
        cx: "121",
        cy: "73",
        r: "2.2",
        fill: "var(--accent)"
    }), __h("circle", {
        cx: "0",
        cy: "104",
        r: "2.1",
        fill: "var(--surface)",
        stroke: "var(--accent)",
        strokeWidth: "1.2"
    }), __h("circle", {
        cx: "104",
        cy: "0",
        r: "2.1",
        fill: "var(--surface)",
        stroke: "var(--accent)",
        strokeWidth: "1.2"
    }), __h("circle", {
        cx: "168",
        cy: "64",
        r: "2.1",
        fill: "var(--surface)",
        stroke: "var(--highlight)",
        strokeWidth: "1.2"
    })), __h("text", {
        x: "58",
        y: "45",
        fill: "var(--accent)",
        fontSize: "22",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        opacity: "0.85"
    }, "φ"), __h("text", {
        x: "56",
        y: "58",
        fill: "var(--muted)",
        fontSize: "7.5",
        fontFamily: "Georgia, serif",
        letterSpacing: "0.8",
        opacity: "0.75"
    }, "1.618"), __h("circle", {
        cx: "192",
        cy: "36",
        r: "1.5",
        fill: "var(--highlight)",
        className: "art-rise"
    }), __h(PlateFrame, null));
}
function MathPolyhedra({ uid }) {
    return __h("g", null, __h("defs", null, __h("radialGradient", {
        id: `${uid}-g`,
        cx: "50%",
        cy: "50%",
        r: "50%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--highlight)",
        stopOpacity: "0.22"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--highlight)",
        stopOpacity: "0"
    })), __h("linearGradient", {
        id: `${uid}-f1`,
        x1: "0%",
        y1: "0%",
        x2: "100%",
        y2: "100%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--accent)",
        stopOpacity: "0.28"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--accent)",
        stopOpacity: "0.04"
    })), __h("linearGradient", {
        id: `${uid}-f2`,
        x1: "100%",
        y1: "0%",
        x2: "0%",
        y2: "100%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--highlight)",
        stopOpacity: "0.22"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--highlight)",
        stopOpacity: "0.03"
    }))), __h("rect", {
        x: "0",
        y: "0",
        width: "240",
        height: "148",
        fill: `url(#${uid}-g)`
    }), __h("g", {
        className: "art-spin-slow",
        style: {
            transformOrigin: '120px 74px'
        }
    }, __h("ellipse", {
        cx: "120",
        cy: "74",
        rx: "74",
        ry: "26",
        fill: "none",
        stroke: "var(--highlight)",
        strokeWidth: "0.85",
        strokeDasharray: "4 4",
        opacity: "0.65",
        className: "art-dash-flow",
        transform: "rotate(-18 120 74)"
    }), __h("circle", {
        cx: "190",
        cy: "54",
        r: "2.4",
        fill: "var(--highlight)"
    })), __h("g", {
        className: "art-spin-rev",
        style: {
            transformOrigin: '120px 74px'
        }
    }, __h("circle", {
        cx: "120",
        cy: "74",
        r: "56",
        fill: "none",
        stroke: "var(--muted)",
        strokeWidth: "0.55",
        strokeDasharray: "2 5",
        opacity: "0.4"
    }), __h("circle", {
        cx: "64",
        cy: "74",
        r: "1.8",
        fill: "var(--accent)"
    })), __h("g", {
        transform: "translate(120, 74)",
        className: "art-float"
    }, __h("g", {
        stroke: "var(--muted)",
        strokeWidth: "0.7",
        strokeDasharray: "2.5 2.5",
        opacity: "0.5",
        fill: "none",
        className: "art-dash-flow-rev"
    }, __h("line", {
        x1: "0",
        y1: "-46",
        x2: "0",
        y2: "46"
    }), __h("polygon", {
        points: "0,46 -42,-16 42,-16"
    })), __h("polygon", {
        points: "0,-46 -42,-16 0,-2",
        fill: `url(#${uid}-f1)`
    }), __h("polygon", {
        points: "0,-46 42,-16 0,-2",
        fill: `url(#${uid}-f2)`
    }), __h("polygon", {
        points: "0,-2 -42,-16 -26,32",
        fill: `url(#${uid}-f2)`,
        opacity: "0.75"
    }), __h("polygon", {
        points: "0,-2 42,-16 26,32",
        fill: `url(#${uid}-f1)`,
        opacity: "0.85"
    }), __h("polygon", {
        points: "0,-2 -26,32 26,32",
        fill: "var(--accent)",
        opacity: "0.08"
    }), __h("polygon", {
        points: "0,46 -26,32 26,32",
        fill: "var(--highlight)",
        opacity: "0.14"
    }), __h("g", {
        stroke: "var(--accent)",
        strokeWidth: "1.25",
        strokeLinejoin: "round",
        fill: "none"
    }, __h("polygon", {
        points: "0,-46 -42,-16 -26,32 0,46 26,32 42,-16"
    }), __h("line", {
        x1: "0",
        y1: "-46",
        x2: "0",
        y2: "-2"
    }), __h("line", {
        x1: "-42",
        y1: "-16",
        x2: "0",
        y2: "-2"
    }), __h("line", {
        x1: "42",
        y1: "-16",
        x2: "0",
        y2: "-2"
    }), __h("line", {
        x1: "-26",
        y1: "32",
        x2: "0",
        y2: "-2"
    }), __h("line", {
        x1: "26",
        y1: "32",
        x2: "0",
        y2: "-2"
    }), __h("line", {
        x1: "-26",
        y1: "32",
        x2: "26",
        y2: "32"
    })), [
        [
            0,
            -46
        ],
        [
            -42,
            -16
        ],
        [
            42,
            -16
        ],
        [
            -26,
            32
        ],
        [
            26,
            32
        ],
        [
            0,
            46
        ]
    ].map(([cx, cy], i)=>__h("circle", {
            key: i,
            cx: cx,
            cy: cy,
            r: "2.2",
            fill: "var(--surface)",
            stroke: "var(--accent)",
            strokeWidth: "1.2"
        })), __h("circle", {
        cx: "0",
        cy: "-2",
        r: "3",
        fill: "var(--highlight)",
        className: "art-pulse-soft"
    })), __h("text", {
        x: "24",
        y: "124",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        opacity: "0.75"
    }, "V − E + F = 2"), __h(PlateFrame, null));
}
function MathLissajous({ uid }) {
    const pathD = useMemo(()=>{
        const pts = [];
        for(let i = 0; i <= 140; i++){
            const t = i / 140 * Math.PI * 2;
            pts.push(`${i === 0 ? 'M' : 'L'} ${(120 + 62 * Math.sin(3 * t + Math.PI / 4)).toFixed(1)} ${(74 + 44 * Math.sin(2 * t)).toFixed(1)}`);
        }
        return pts.join(' ') + ' Z';
    }, []);
    const ghostD = useMemo(()=>{
        const pts = [];
        for(let i = 0; i <= 120; i++){
            const t = i / 120 * Math.PI * 2;
            pts.push(`${i === 0 ? 'M' : 'L'} ${(120 + 62 * Math.sin(3 * t + 0.55)).toFixed(1)} ${(74 + 44 * Math.sin(2 * t)).toFixed(1)}`);
        }
        return pts.join(' ') + ' Z';
    }, []);
    return __h("g", null, __h("defs", null, __h("radialGradient", {
        id: `${uid}-g`,
        cx: "50%",
        cy: "50%",
        r: "54%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--accent)",
        stopOpacity: "0.18"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--accent)",
        stopOpacity: "0"
    }))), __h("rect", {
        x: "0",
        y: "0",
        width: "240",
        height: "148",
        fill: `url(#${uid}-g)`
    }), __h("g", {
        className: "art-spin-slow",
        style: {
            transformOrigin: '120px 74px'
        }
    }, __h("circle", {
        cx: "120",
        cy: "74",
        r: "59",
        fill: "none",
        stroke: "var(--muted)",
        strokeWidth: "0.6",
        strokeDasharray: "3 4",
        opacity: "0.45"
    }), __h("circle", {
        cx: "179",
        cy: "74",
        r: "2.2",
        fill: "var(--accent)"
    })), __h("line", {
        x1: "36",
        y1: "74",
        x2: "204",
        y2: "74",
        stroke: "var(--muted)",
        strokeWidth: "0.45",
        opacity: "0.3"
    }), __h("line", {
        x1: "120",
        y1: "16",
        x2: "120",
        y2: "132",
        stroke: "var(--muted)",
        strokeWidth: "0.45",
        opacity: "0.3"
    }), __h("path", {
        d: ghostD,
        fill: "none",
        stroke: "var(--highlight)",
        strokeWidth: "1",
        strokeDasharray: "4 4",
        className: "art-dash-flow-fast",
        opacity: "0.7"
    }), __h("path", {
        d: pathD,
        fill: "none",
        stroke: "var(--accent)",
        strokeWidth: "1.9",
        strokeLinejoin: "round"
    }), __h("circle", {
        cx: "120",
        cy: "74",
        r: "3",
        fill: "var(--highlight)",
        className: "art-pulse-soft"
    }), __h("text", {
        x: "176",
        y: "128",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        opacity: "0.75"
    }, "3 : 2"), __h(PlateFrame, null));
}
function MathParabola({ uid }) {
    const yAt = (x)=>112 - (x - 120) * (x - 120) / 96;
    const focusY = 112 - 24;
    const rays = [
        60,
        80,
        160,
        180
    ];
    return __h("g", null, __h("defs", null, __h("radialGradient", {
        id: `${uid}-f`,
        cx: "50%",
        cy: "50%",
        r: "50%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--accent)",
        stopOpacity: "0.48"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--accent)",
        stopOpacity: "0"
    }))), __h("line", {
        x1: "120",
        y1: "12",
        x2: "120",
        y2: "136",
        stroke: "var(--muted)",
        strokeWidth: "0.55",
        opacity: "0.38"
    }), __h("line", {
        x1: "22",
        y1: "112",
        x2: "218",
        y2: "112",
        stroke: "var(--muted)",
        strokeWidth: "0.55",
        opacity: "0.38"
    }), __h("path", {
        d: "M 32 52 Q 120 172 208 52",
        fill: "none",
        stroke: "var(--muted)",
        strokeWidth: "0.6",
        strokeDasharray: "3 4",
        className: "art-dash-flow",
        opacity: "0.36"
    }), __h("path", {
        d: `M 32 ${yAt(32).toFixed(1)} Q 120 ${(224 - yAt(32)).toFixed(1)} 208 ${yAt(208).toFixed(1)}`,
        fill: "none",
        stroke: "var(--accent)",
        strokeWidth: "2.1",
        strokeLinecap: "round"
    }), __h("g", {
        stroke: "var(--highlight)",
        strokeWidth: "1.05",
        strokeDasharray: "4 4",
        className: "art-dash-flow-fast",
        fill: "none",
        opacity: "0.88"
    }, rays.map((rx)=>__h("polyline", {
            key: rx,
            points: `${rx},16 ${rx},${yAt(rx).toFixed(1)} 120,${focusY}`
        }))), rays.map((rx)=>__h("circle", {
            key: `pt-${rx}`,
            cx: rx,
            cy: yAt(rx),
            r: "2",
            fill: "var(--accent)",
            className: "art-pulse-soft"
        })), __h("circle", {
        cx: "120",
        cy: focusY,
        r: "14",
        fill: `url(#${uid}-f)`,
        className: "art-pulse-soft"
    }), __h("circle", {
        cx: "120",
        cy: focusY,
        r: "3",
        fill: "var(--accent)"
    }), __h("text", {
        x: "128",
        y: focusY - 3,
        fill: "var(--accent)",
        fontSize: "10",
        fontFamily: "Georgia, serif",
        fontStyle: "italic"
    }, "F"), __h("text", {
        x: "34",
        y: "128",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        opacity: "0.75"
    }, "y = x²"), __h(PlateFrame, null));
}
function MathMobius({ uid }) {
    return __h("g", null, __h("defs", null, __h("radialGradient", {
        id: `${uid}-g`,
        cx: "50%",
        cy: "50%",
        r: "52%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--accent)",
        stopOpacity: "0.2"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--accent)",
        stopOpacity: "0"
    }))), __h("rect", {
        x: "0",
        y: "0",
        width: "240",
        height: "148",
        fill: `url(#${uid}-g)`
    }), __h("g", {
        className: "art-swing-soft",
        style: {
            transformOrigin: '120px 74px'
        }
    }, __h("path", {
        d: "M 46 74 C 46 38, 102 38, 120 74 C 138 110, 194 110, 194 74 C 194 38, 138 38, 120 74 C 102 110, 46 110, 46 74 Z",
        fill: "none",
        stroke: "var(--accent)",
        strokeWidth: "11",
        strokeLinecap: "round",
        opacity: "0.18"
    }), __h("path", {
        d: "M 46 74 C 46 38, 102 38, 120 74 C 138 110, 194 110, 194 74 C 194 38, 138 38, 120 74 C 102 110, 46 110, 46 74 Z",
        fill: "none",
        stroke: "var(--accent)",
        strokeWidth: "2.1"
    }), __h("path", {
        d: "M 46 74 C 46 38, 102 38, 120 74 C 138 110, 194 110, 194 74 C 194 38, 138 38, 120 74 C 102 110, 46 110, 46 74 Z",
        fill: "none",
        stroke: "var(--highlight)",
        strokeWidth: "1.2",
        strokeDasharray: "6 6",
        className: "art-dash-flow-fast"
    })), __h("circle", {
        cx: "120",
        cy: "74",
        r: "3.5",
        fill: "var(--highlight)",
        className: "art-pulse-soft"
    }), __h("text", {
        x: "115",
        y: "128",
        fill: "var(--muted)",
        fontSize: "9.5",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        opacity: "0.8"
    }, "∞"), __h(PlateFrame, null));
}
function MathCardioid({ uid }) {
    const chords = useMemo(()=>{
        const out = [];
        const n = 28;
        for(let i = 1; i < n; i++){
            const a1 = i / n * Math.PI * 2;
            const a2 = i * 2 / n * Math.PI * 2;
            out.push([
                120 + 54 * Math.cos(a1),
                74 + 54 * Math.sin(a1),
                120 + 54 * Math.cos(a2),
                74 + 54 * Math.sin(a2)
            ]);
        }
        return out;
    }, []);
    return __h("g", null, __h("defs", null, __h("radialGradient", {
        id: `${uid}-g`,
        cx: "58%",
        cy: "50%",
        r: "48%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--accent)",
        stopOpacity: "0.24"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--accent)",
        stopOpacity: "0"
    }))), __h("rect", {
        x: "0",
        y: "0",
        width: "240",
        height: "148",
        fill: `url(#${uid}-g)`
    }), __h("g", {
        className: "art-spin-slow",
        style: {
            transformOrigin: '120px 74px'
        }
    }, __h("circle", {
        cx: "120",
        cy: "74",
        r: "54",
        fill: "none",
        stroke: "var(--accent)",
        strokeWidth: "1",
        strokeDasharray: "4 4",
        className: "art-dash-flow",
        opacity: "0.85"
    }), chords.map(([x1, y1, x2, y2], i)=>__h("line", {
            key: i,
            x1: x1,
            y1: y1,
            x2: x2,
            y2: y2,
            stroke: i % 2 === 0 ? 'var(--accent)' : 'var(--highlight)',
            strokeWidth: "0.7",
            opacity: "0.48"
        })), __h("circle", {
        cx: "174",
        cy: "74",
        r: "2.6",
        fill: "var(--highlight)"
    })), __h("circle", {
        cx: "120",
        cy: "74",
        r: "57",
        fill: "none",
        stroke: "var(--muted)",
        strokeWidth: "0.5",
        opacity: "0.35"
    }), __h("text", {
        x: "24",
        y: "128",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        opacity: "0.75"
    }, "r = 1 − cos θ"), __h(PlateFrame, null));
}
function MathTheodorus({ uid }) {
    const tris = useMemo(()=>{
        const out = [];
        let angle = 0;
        const scale = 15;
        for(let n = 1; n <= 12; n++){
            const r1 = Math.sqrt(n) * scale;
            const r2 = Math.sqrt(n + 1) * scale;
            const dAngle = Math.atan(1 / Math.sqrt(n));
            const x1 = 120 + r1 * Math.cos(angle);
            const y1 = 76 + r1 * Math.sin(angle);
            angle += dAngle;
            const x2 = 120 + r2 * Math.cos(angle);
            const y2 = 76 + r2 * Math.sin(angle);
            out.push({
                d: `M 120 76 L ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)} Z`,
                x2,
                y2,
                i: n
            });
        }
        return out;
    }, []);
    return __h("g", null, __h("defs", null, __h("radialGradient", {
        id: `${uid}-g`,
        cx: "50%",
        cy: "52%",
        r: "48%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--highlight)",
        stopOpacity: "0.22"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--highlight)",
        stopOpacity: "0"
    }))), __h("rect", {
        x: "0",
        y: "0",
        width: "240",
        height: "148",
        fill: `url(#${uid}-g)`
    }), __h("g", {
        className: "art-spin-slow",
        style: {
            transformOrigin: '120px 76px'
        }
    }, tris.map((t)=>__h("path", {
            key: t.i,
            d: t.d,
            fill: t.i % 2 === 0 ? 'var(--accent)' : 'var(--highlight)',
            fillOpacity: 0.07 + t.i * 0.01,
            stroke: t.i % 2 === 0 ? 'var(--accent)' : 'var(--highlight)',
            strokeWidth: "0.95",
            opacity: "0.78"
        })), __h("circle", {
        cx: "120",
        cy: "76",
        r: "3",
        fill: "var(--accent)",
        className: "art-pulse-soft"
    })), __h("circle", {
        cx: "120",
        cy: "76",
        r: "56",
        fill: "none",
        stroke: "var(--muted)",
        strokeWidth: "0.55",
        strokeDasharray: "3 5",
        className: "art-dash-flow",
        opacity: "0.4"
    }), __h("text", {
        x: "24",
        y: "128",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        opacity: "0.75"
    }, "√2, √3, √4…"), __h(PlateFrame, null));
}
function MathTorus({ uid }) {
    const rings = [
        0,
        30,
        60,
        90,
        120,
        150
    ];
    return __h("g", null, __h("defs", null, __h("radialGradient", {
        id: `${uid}-g`,
        cx: "50%",
        cy: "50%",
        r: "50%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--accent)",
        stopOpacity: "0.2"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--accent)",
        stopOpacity: "0"
    }))), __h("rect", {
        x: "0",
        y: "0",
        width: "240",
        height: "148",
        fill: `url(#${uid}-g)`
    }), __h("g", {
        className: "art-spin-med",
        style: {
            transformOrigin: '120px 74px'
        }
    }, rings.map((deg, idx)=>__h("ellipse", {
            key: deg,
            cx: "120",
            cy: "74",
            rx: "56",
            ry: "24",
            fill: "none",
            stroke: idx % 2 === 0 ? 'var(--accent)' : 'var(--highlight)',
            strokeWidth: "0.95",
            opacity: "0.58",
            transform: `rotate(${deg} 120 74)`
        }))), __h("circle", {
        cx: "120",
        cy: "74",
        r: "56",
        fill: "none",
        stroke: "var(--muted)",
        strokeWidth: "0.6",
        strokeDasharray: "4 4",
        className: "art-dash-flow",
        opacity: "0.55"
    }), __h("circle", {
        cx: "120",
        cy: "74",
        r: "22",
        fill: "var(--bg)",
        fillOpacity: "0.75",
        stroke: "var(--accent)",
        strokeWidth: "1",
        strokeDasharray: "3 3",
        className: "art-dash-flow-rev"
    }), __h("circle", {
        cx: "120",
        cy: "74",
        r: "2.5",
        fill: "var(--highlight)",
        className: "art-pulse-soft"
    }), __h("text", {
        x: "176",
        y: "128",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        opacity: "0.75"
    }, "S¹ × S¹"), __h(PlateFrame, null));
}
function MathUnitCircle({ uid }) {
    return __h("g", null, __h("defs", null, __h("radialGradient", {
        id: `${uid}-g`,
        cx: "50%",
        cy: "50%",
        r: "48%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--highlight)",
        stopOpacity: "0.2"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--highlight)",
        stopOpacity: "0"
    }))), __h("rect", {
        x: "0",
        y: "0",
        width: "240",
        height: "148",
        fill: `url(#${uid}-g)`
    }), __h("line", {
        x1: "24",
        y1: "74",
        x2: "218",
        y2: "74",
        stroke: "var(--muted)",
        strokeWidth: "0.65",
        opacity: "0.45"
    }), __h("line", {
        x1: "88",
        y1: "14",
        x2: "88",
        y2: "134",
        stroke: "var(--muted)",
        strokeWidth: "0.65",
        opacity: "0.45"
    }), __h("circle", {
        cx: "88",
        cy: "74",
        r: "44",
        fill: "none",
        stroke: "var(--accent)",
        strokeWidth: "1.5",
        opacity: "0.88"
    }), __h("circle", {
        cx: "88",
        cy: "74",
        r: "44",
        fill: "none",
        stroke: "var(--highlight)",
        strokeWidth: "1",
        strokeDasharray: "4 5",
        className: "art-dash-flow",
        opacity: "0.6"
    }), __h("g", {
        className: "art-spin-med",
        style: {
            transformOrigin: '88px 74px'
        }
    }, __h("line", {
        x1: "88",
        y1: "74",
        x2: "132",
        y2: "74",
        stroke: "var(--accent)",
        strokeWidth: "2"
    }), __h("circle", {
        cx: "132",
        cy: "74",
        r: "3.4",
        fill: "var(--highlight)"
    })), __h("path", {
        d: "M 132 74 Q 152 32 172 74 T 212 74",
        fill: "none",
        stroke: "var(--highlight)",
        strokeWidth: "1.65",
        strokeDasharray: "5 3",
        className: "art-dash-flow-fast"
    }), __h("circle", {
        cx: "132",
        cy: "74",
        r: "1.8",
        fill: "var(--accent)"
    }), __h("text", {
        x: "142",
        y: "26",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        opacity: "0.82"
    }, "eⁱᶿ = cos θ + i·sin θ"), __h("text", {
        x: "128",
        y: "128",
        fill: "var(--muted)",
        fontSize: "7.5",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        opacity: "0.68"
    }, "sin θ"), __h(PlateFrame, null));
}
function MathConics({ uid }) {
    return __h("g", null, __h("defs", null, __h("linearGradient", {
        id: `${uid}-cone`,
        x1: "0%",
        y1: "0%",
        x2: "100%",
        y2: "100%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--accent)",
        stopOpacity: "0.24"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--highlight)",
        stopOpacity: "0.06"
    }))), __h("polygon", {
        points: "120,74 72,18 168,18",
        fill: `url(#${uid}-cone)`,
        stroke: "var(--muted)",
        strokeWidth: "0.9",
        opacity: "0.65"
    }), __h("polygon", {
        points: "120,74 72,130 168,130",
        fill: `url(#${uid}-cone)`,
        stroke: "var(--muted)",
        strokeWidth: "0.9",
        opacity: "0.65"
    }), __h("line", {
        x1: "120",
        y1: "12",
        x2: "120",
        y2: "136",
        stroke: "var(--muted)",
        strokeWidth: "0.55",
        strokeDasharray: "3 3",
        opacity: "0.45",
        className: "art-dash-flow"
    }), __h("ellipse", {
        cx: "120",
        cy: "40",
        rx: "26",
        ry: "6.5",
        fill: "var(--accent)",
        fillOpacity: "0.18",
        stroke: "var(--accent)",
        strokeWidth: "1.5",
        transform: "rotate(-12 120 40)"
    }), __h("path", {
        d: "M 103 18 Q 120 44 137 18",
        fill: "none",
        stroke: "var(--highlight)",
        strokeWidth: "1.55",
        strokeDasharray: "4 3",
        className: "art-dash-flow-fast"
    }), __h("path", {
        d: "M 96 129 Q 120 84 144 129",
        fill: "none",
        stroke: "var(--accent)",
        strokeWidth: "1.7"
    }), __h("circle", {
        cx: "120",
        cy: "74",
        r: "6",
        fill: "var(--highlight)",
        opacity: "0.24",
        className: "art-pulse-soft"
    }), __h("circle", {
        cx: "120",
        cy: "74",
        r: "2.6",
        fill: "var(--highlight)"
    }), __h("text", {
        x: "174",
        y: "128",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        opacity: "0.75"
    }, "a, b, e"), __h(PlateFrame, null));
}
function MathSierpinski({ uid }) {
    const tris = useMemo(()=>{
        const out = [];
        const sub = (x1, y1, x2, y2, x3, y3, d)=>{
            if (d === 0) {
                out.push(`${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)} ${x3.toFixed(1)},${y3.toFixed(1)}`);
                return;
            }
            const m12x = (x1 + x2) / 2, m12y = (y1 + y2) / 2;
            const m23x = (x2 + x3) / 2, m23y = (y2 + y3) / 2;
            const m31x = (x3 + x1) / 2, m31y = (y3 + y1) / 2;
            sub(x1, y1, m12x, m12y, m31x, m31y, d - 1);
            sub(m12x, m12y, x2, y2, m23x, m23y, d - 1);
            sub(m31x, m31y, m23x, m23y, x3, y3, d - 1);
        };
        const r = 56;
        const cx = 120, cy = 84;
        const a1 = -Math.PI / 2;
        const a2 = a1 + 2 * Math.PI / 3;
        const a3 = a2 + 2 * Math.PI / 3;
        sub(cx + r * Math.cos(a1), cy + r * Math.sin(a1), cx + r * Math.cos(a2), cy + r * Math.sin(a2), cx + r * Math.cos(a3), cy + r * Math.sin(a3), 3);
        return out;
    }, []);
    return __h("g", null, __h("defs", null, __h("radialGradient", {
        id: `${uid}-g`,
        cx: "50%",
        cy: "58%",
        r: "52%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--accent)",
        stopOpacity: "0.24"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--accent)",
        stopOpacity: "0"
    }))), __h("rect", {
        x: "0",
        y: "0",
        width: "240",
        height: "148",
        fill: `url(#${uid}-g)`
    }), __h("circle", {
        cx: "120",
        cy: "84",
        r: "56",
        fill: "none",
        stroke: "var(--muted)",
        strokeWidth: "0.55",
        strokeDasharray: "3 5",
        className: "art-dash-flow",
        opacity: "0.45"
    }), __h("g", {
        className: "art-float"
    }, tris.map((pts, i)=>__h("polygon", {
            key: i,
            points: pts,
            fill: i % 3 === 0 ? 'var(--accent)' : 'var(--highlight)',
            fillOpacity: i % 2 === 0 ? 0.28 : 0.14,
            stroke: "var(--accent)",
            strokeWidth: "0.7"
        }))), __h("circle", {
        cx: "120",
        cy: "84",
        r: "2.8",
        fill: "var(--highlight)",
        className: "art-pulse-soft"
    }), __h("text", {
        x: "22",
        y: "128",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        opacity: "0.75"
    }, "D = log₂ 3"), __h(PlateFrame, null));
}
function MathPolarRose({ uid }) {
    const roseD = useMemo(()=>{
        const pts = [];
        for(let i = 0; i <= 180; i++){
            const t = i / 180 * Math.PI * 2;
            const r = 52 * Math.cos(4 * t);
            pts.push(`${i === 0 ? 'M' : 'L'} ${(120 + r * Math.cos(t)).toFixed(1)} ${(74 + r * Math.sin(t)).toFixed(1)}`);
        }
        return pts.join(' ') + ' Z';
    }, []);
    return __h("g", null, __h("defs", null, __h("radialGradient", {
        id: `${uid}-g`,
        cx: "50%",
        cy: "50%",
        r: "48%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--accent)",
        stopOpacity: "0.28"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--highlight)",
        stopOpacity: "0"
    }))), __h("rect", {
        x: "0",
        y: "0",
        width: "240",
        height: "148",
        fill: `url(#${uid}-g)`
    }), __h("circle", {
        cx: "120",
        cy: "74",
        r: "56",
        fill: "none",
        stroke: "var(--muted)",
        strokeWidth: "0.55",
        strokeDasharray: "3 4",
        className: "art-dash-flow",
        opacity: "0.45"
    }), __h("g", {
        className: "art-spin-slow",
        style: {
            transformOrigin: '120px 74px'
        }
    }, __h("path", {
        d: roseD,
        fill: "var(--accent)",
        fillOpacity: "0.14",
        stroke: "var(--accent)",
        strokeWidth: "1.5"
    }), __h("path", {
        d: roseD,
        fill: "none",
        stroke: "var(--highlight)",
        strokeWidth: "0.9",
        strokeDasharray: "4 4",
        className: "art-dash-flow-fast",
        opacity: "0.7",
        transform: "rotate(22.5 120 74)"
    })), __h("circle", {
        cx: "120",
        cy: "74",
        r: "4",
        fill: "var(--surface)",
        stroke: "var(--accent)",
        strokeWidth: "1.5",
        className: "art-pulse-soft"
    }), __h("text", {
        x: "172",
        y: "128",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        opacity: "0.75"
    }, "r = cos 4θ"), __h(PlateFrame, null));
}
function MathCycloid({ uid }) {
    const r = 24;
    const x0 = 44;
    const yBase = 104;
    const curveD = useMemo(()=>{
        const pts = [];
        for(let i = 0; i <= 60; i++){
            const t = i / 60 * Math.PI * 2;
            const x = x0 + r * (t - Math.sin(t));
            const y = yBase - r * (1 - Math.cos(t));
            pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
        }
        return pts.join(' ');
    }, []);
    const snapshots = [
        Math.PI / 2,
        Math.PI,
        3 * Math.PI / 2
    ];
    return __h("g", null, __h("defs", null, __h("radialGradient", {
        id: `${uid}-g`,
        cx: "50%",
        cy: "62%",
        r: "54%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--accent)",
        stopOpacity: "0.18"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--accent)",
        stopOpacity: "0"
    }))), __h("rect", {
        x: "0",
        y: "0",
        width: "240",
        height: "148",
        fill: `url(#${uid}-g)`
    }), __h("line", {
        x1: "22",
        y1: yBase,
        x2: "218",
        y2: yBase,
        stroke: "var(--muted)",
        strokeWidth: "0.75",
        opacity: "0.55"
    }), snapshots.map((theta)=>{
        const cx = x0 + r * theta;
        const cy = yBase - r;
        const px = cx - r * Math.sin(theta);
        const py = cy + r * Math.cos(theta);
        return __h("g", {
            key: theta,
            opacity: theta === Math.PI ? 0.92 : 0.42
        }, __h("circle", {
            cx: cx,
            cy: cy,
            r: r,
            fill: "none",
            stroke: "var(--muted)",
            strokeWidth: "0.8",
            strokeDasharray: "3 3"
        }), __h("line", {
            x1: cx,
            y1: cy,
            x2: px,
            y2: py,
            stroke: "var(--highlight)",
            strokeWidth: "1"
        }), __h("circle", {
            cx: cx,
            cy: cy,
            r: "1.8",
            fill: "var(--muted)"
        }), __h("circle", {
            cx: px,
            cy: py,
            r: "2.6",
            fill: "var(--highlight)",
            className: "art-pulse-soft"
        }));
    }), __h("path", {
        d: curveD,
        fill: "none",
        stroke: "var(--accent)",
        strokeWidth: "2.1",
        strokeLinecap: "round"
    }), __h("path", {
        d: curveD,
        fill: "none",
        stroke: "var(--highlight)",
        strokeWidth: "1.2",
        strokeDasharray: "6 4",
        className: "art-dash-flow-fast"
    }), __h("circle", {
        cx: x0,
        cy: yBase,
        r: "2.2",
        fill: "var(--accent)"
    }), __h("circle", {
        cx: x0 + r * Math.PI * 2,
        cy: yBase,
        r: "2.2",
        fill: "var(--accent)"
    }), __h("text", {
        x: "24",
        y: "128",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        opacity: "0.75"
    }, "x = r(t − sin t)"), __h(PlateFrame, null));
}
function MathFourier({ uid }) {
    return __h("g", null, __h("defs", null, __h("radialGradient", {
        id: `${uid}-g`,
        cx: "36%",
        cy: "50%",
        r: "48%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--highlight)",
        stopOpacity: "0.2"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--highlight)",
        stopOpacity: "0"
    }))), __h("rect", {
        x: "0",
        y: "0",
        width: "240",
        height: "148",
        fill: `url(#${uid}-g)`
    }), __h("line", {
        x1: "22",
        y1: "74",
        x2: "218",
        y2: "74",
        stroke: "var(--muted)",
        strokeWidth: "0.5",
        opacity: "0.35"
    }), __h("circle", {
        cx: "80",
        cy: "74",
        r: "32",
        fill: "none",
        stroke: "var(--accent)",
        strokeWidth: "1.15",
        strokeDasharray: "4 4",
        className: "art-dash-flow",
        opacity: "0.75"
    }), __h("g", {
        className: "art-spin-med",
        style: {
            transformOrigin: '80px 74px'
        }
    }, __h("line", {
        x1: "80",
        y1: "74",
        x2: "112",
        y2: "74",
        stroke: "var(--accent)",
        strokeWidth: "1.6"
    }), __h("circle", {
        cx: "112",
        cy: "74",
        r: "12",
        fill: "none",
        stroke: "var(--highlight)",
        strokeWidth: "1",
        strokeDasharray: "3 3",
        opacity: "0.85"
    }), __h("g", {
        className: "art-spin-rev",
        style: {
            transformOrigin: '112px 74px'
        }
    }, __h("line", {
        x1: "112",
        y1: "74",
        x2: "124",
        y2: "74",
        stroke: "var(--highlight)",
        strokeWidth: "1.4"
    }), __h("circle", {
        cx: "124",
        cy: "74",
        r: "2.8",
        fill: "var(--highlight)"
    }))), __h("circle", {
        cx: "80",
        cy: "74",
        r: "2.4",
        fill: "var(--accent)"
    }), __h("path", {
        d: "M 134 74 C 142 36, 152 46, 158 38 C 164 46, 170 36, 178 74 C 186 112, 194 102, 200 110 C 206 102, 212 112, 220 74",
        fill: "none",
        stroke: "var(--accent)",
        strokeWidth: "1.8",
        strokeDasharray: "6 3",
        className: "art-dash-flow-fast"
    }), __h("text", {
        x: "150",
        y: "128",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        opacity: "0.75"
    }, "∑ aₙ sin(nθ)"), __h(PlateFrame, null));
}
function MathPythagoras({ uid }) {
    const A = [
        98,
        68
    ];
    const C = [
        98,
        92
    ];
    const B = [
        130,
        92
    ];
    const H1 = [
        A[0] + 24,
        A[1] - 32
    ];
    const H2 = [
        B[0] + 24,
        B[1] - 32
    ];
    return __h("g", null, __h("defs", null, __h("radialGradient", {
        id: `${uid}-g`,
        cx: "50%",
        cy: "54%",
        r: "52%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--highlight)",
        stopOpacity: "0.18"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--accent)",
        stopOpacity: "0"
    }))), __h("rect", {
        x: "0",
        y: "0",
        width: "240",
        height: "148",
        fill: `url(#${uid}-g)`
    }), __h("rect", {
        x: 98 - 24,
        y: 68,
        width: "24",
        height: "24",
        fill: "var(--accent)",
        fillOpacity: "0.18",
        stroke: "var(--accent)",
        strokeWidth: "1.2",
        className: "art-pulse-soft"
    }), __h("text", {
        x: "80",
        y: "83",
        fill: "var(--accent)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic"
    }, "a²"), __h("rect", {
        x: "98",
        y: "92",
        width: "32",
        height: "32",
        fill: "var(--ok)",
        fillOpacity: "0.16",
        stroke: "var(--ok)",
        strokeWidth: "1.2",
        className: "art-pulse-soft"
    }), __h("text", {
        x: "110",
        y: "111",
        fill: "var(--ok)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic"
    }, "b²"), __h("polygon", {
        points: `${A[0]},${A[1]} ${B[0]},${B[1]} ${H2[0]},${H2[1]} ${H1[0]},${H1[1]}`,
        fill: "var(--highlight)",
        fillOpacity: "0.16",
        stroke: "var(--highlight)",
        strokeWidth: "1.25"
    }), __h("line", {
        x1: A[0],
        y1: A[1],
        x2: H2[0],
        y2: H2[1],
        stroke: "var(--highlight)",
        strokeWidth: "0.7",
        strokeDasharray: "3 3",
        className: "art-dash-flow",
        opacity: "0.65"
    }), __h("line", {
        x1: B[0],
        y1: B[1],
        x2: H1[0],
        y2: H1[1],
        stroke: "var(--highlight)",
        strokeWidth: "0.7",
        strokeDasharray: "3 3",
        className: "art-dash-flow-rev",
        opacity: "0.65"
    }), __h("text", {
        x: "121",
        y: "66",
        fill: "var(--highlight)",
        fontSize: "8.5",
        fontFamily: "Georgia, serif",
        fontStyle: "italic"
    }, "c²"), __h("polygon", {
        points: `${A[0]},${A[1]} ${C[0]},${C[1]} ${B[0]},${B[1]}`,
        fill: "var(--surface)",
        fillOpacity: "0.35",
        stroke: "var(--text)",
        strokeWidth: "1.6",
        strokeLinejoin: "round"
    }), __h("polyline", {
        points: "98,86 104,86 104,92",
        fill: "none",
        stroke: "var(--text)",
        strokeWidth: "1",
        opacity: "0.75"
    }), __h("text", {
        x: "164",
        y: "128",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        opacity: "0.78"
    }, "a² + b² = c²"), __h(PlateFrame, null));
}
function MathPascal({ uid }) {
    const rows = useMemo(()=>{
        const data = [
            [
                1
            ]
        ];
        for(let r = 1; r < 6; r++){
            const prev = data[r - 1];
            const next = [
                1
            ];
            for(let c = 1; c < r; c++)next.push(prev[c - 1] + prev[c]);
            next.push(1);
            data.push(next);
        }
        return data;
    }, []);
    const dx = 22;
    const dy = 18;
    const topY = 26;
    return __h("g", null, __h("defs", null, __h("radialGradient", {
        id: `${uid}-g`,
        cx: "50%",
        cy: "54%",
        r: "52%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--accent)",
        stopOpacity: "0.2"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--accent)",
        stopOpacity: "0"
    }))), __h("rect", {
        x: "0",
        y: "0",
        width: "240",
        height: "148",
        fill: `url(#${uid}-g)`
    }), __h("g", {
        stroke: "var(--muted)",
        strokeWidth: "0.6",
        strokeDasharray: "3 3",
        className: "art-dash-flow",
        opacity: "0.45"
    }, rows.slice(0, -1).map((row, r)=>row.map((_, c)=>{
            const x1 = 120 + (c - r / 2) * dx;
            const y1 = topY + r * dy;
            const y2 = topY + (r + 1) * dy;
            return __h("g", {
                key: `${r}-${c}`
            }, __h("line", {
                x1: x1,
                y1: y1,
                x2: 120 + (c - (r + 1) / 2) * dx,
                y2: y2
            }), __h("line", {
                x1: x1,
                y1: y1,
                x2: 120 + (c + 1 - (r + 1) / 2) * dx,
                y2: y2
            }));
        }))), rows.map((row, r)=>row.map((val, c)=>{
            const cx = 120 + (c - r / 2) * dx;
            const cy = topY + r * dy;
            const accent = val % 2 === 1;
            return __h("g", {
                key: `n-${r}-${c}`
            }, __h("circle", {
                cx: cx,
                cy: cy,
                r: "7.2",
                fill: accent ? 'var(--accent)' : 'var(--surface)',
                fillOpacity: accent ? 0.2 : 0.85,
                stroke: accent ? 'var(--accent)' : 'var(--highlight)',
                strokeWidth: "1",
                className: val >= 5 ? 'art-pulse-soft' : undefined
            }), __h("text", {
                x: cx,
                y: cy + 2.6,
                textAnchor: "middle",
                fill: "var(--text)",
                fontSize: val >= 10 ? '6.2' : '7',
                fontFamily: "Georgia, serif"
            }, val));
        })), __h("text", {
        x: "176",
        y: "128",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        opacity: "0.75"
    }, "C(n, k)"), __h(PlateFrame, null));
}
const MATH_PLATES = [
    {
        id: 'math_golden',
        subject: 'mathematics',
        title: loc('Золотая спираль', 'Золота спіраль', 'Golden spiral'),
        render: (uid)=>__h(MathGoldenSpiral, {
                uid: uid
            })
    },
    {
        id: 'math_polyhedra',
        subject: 'mathematics',
        title: loc('Платоновы тела', 'Платонові тіла', 'Platonic solid'),
        render: (uid)=>__h(MathPolyhedra, {
                uid: uid
            })
    },
    {
        id: 'math_lissajous',
        subject: 'mathematics',
        title: loc('Фигура Лиссажу', 'Фігура Ліссажу', 'Lissajous curve'),
        render: (uid)=>__h(MathLissajous, {
                uid: uid
            })
    },
    {
        id: 'math_parabola',
        subject: 'mathematics',
        title: loc('Оптическая парабола', 'Оптична парабола', 'Focal parabola'),
        render: (uid)=>__h(MathParabola, {
                uid: uid
            })
    },
    {
        id: 'math_mobius',
        subject: 'mathematics',
        title: loc('Лента Мёбиуса', 'Стрічка Мебіуса', 'Möbius strip'),
        render: (uid)=>__h(MathMobius, {
                uid: uid
            })
    },
    {
        id: 'math_cardioid',
        subject: 'mathematics',
        title: loc('Кардиоида', 'Кардіоїда', 'Cardioid caustic'),
        render: (uid)=>__h(MathCardioid, {
                uid: uid
            })
    },
    {
        id: 'math_theodorus',
        subject: 'mathematics',
        title: loc('Спираль Теодора', 'Спіраль Теодора', 'Spiral of Theodorus'),
        render: (uid)=>__h(MathTheodorus, {
                uid: uid
            })
    },
    {
        id: 'math_torus',
        subject: 'mathematics',
        title: loc('Проекция тора', 'Проєкція тора', 'Torus projection'),
        render: (uid)=>__h(MathTorus, {
                uid: uid
            })
    },
    {
        id: 'math_unit_circle',
        subject: 'mathematics',
        title: loc('Единичная окружность', 'Одиничне коло', 'Unit circle'),
        render: (uid)=>__h(MathUnitCircle, {
                uid: uid
            })
    },
    {
        id: 'math_conics',
        subject: 'mathematics',
        title: loc('Конические сечения', 'Конічні перерізи', 'Conic sections'),
        render: (uid)=>__h(MathConics, {
                uid: uid
            })
    },
    {
        id: 'math_sierpinski',
        subject: 'mathematics',
        title: loc('Треугольник Серпинского', 'Трикутник Серпінського', 'Sierpinski triangle'),
        render: (uid)=>__h(MathSierpinski, {
                uid: uid
            })
    },
    {
        id: 'math_polar_rose',
        subject: 'mathematics',
        title: loc('Полярная роза', 'Полярна троянда', 'Polar rose'),
        render: (uid)=>__h(MathPolarRose, {
                uid: uid
            })
    },
    {
        id: 'math_cycloid',
        subject: 'mathematics',
        title: loc('Циклоида', 'Циклоїда', 'Cycloid'),
        render: (uid)=>__h(MathCycloid, {
                uid: uid
            })
    },
    {
        id: 'math_fourier',
        subject: 'mathematics',
        title: loc('Эпициклы Фурье', 'Епіцикли Фур’є', 'Fourier epicycles'),
        render: (uid)=>__h(MathFourier, {
                uid: uid
            })
    },
    {
        id: 'math_pythagoras',
        subject: 'mathematics',
        title: loc('Теорема Пифагора', 'Теорема Піфагора', 'Pythagorean theorem'),
        render: (uid)=>__h(MathPythagoras, {
                uid: uid
            })
    },
    {
        id: 'math_pascal',
        subject: 'mathematics',
        title: loc('Треугольник Паскаля', 'Трикутник Паскаля', 'Pascal triangle'),
        render: (uid)=>__h(MathPascal, {
                uid: uid
            })
    }
];


// === physicsPlates.tsx ===
function PhysicsPrism({ uid }) {
    return __h("g", null, __h("defs", null, __h("linearGradient", {
        id: `${uid}-glass`,
        x1: "0%",
        y1: "0%",
        x2: "100%",
        y2: "100%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--highlight)",
        stopOpacity: "0.22"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--accent)",
        stopOpacity: "0.16"
    })), __h("radialGradient", {
        id: `${uid}-halo`,
        cx: "50%",
        cy: "52%",
        r: "48%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--highlight)",
        stopOpacity: "0.26"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--highlight)",
        stopOpacity: "0"
    }))), __h("rect", {
        x: "0",
        y: "0",
        width: "240",
        height: "148",
        fill: `url(#${uid}-halo)`
    }), __h("line", {
        x1: "16",
        y1: "86",
        x2: "97.6",
        y2: "66",
        stroke: "var(--text)",
        strokeWidth: "2.2",
        opacity: "0.82",
        strokeLinecap: "round"
    }), __h("line", {
        x1: "16",
        y1: "86",
        x2: "97.6",
        y2: "66",
        stroke: "var(--highlight)",
        strokeWidth: "1.4",
        strokeDasharray: "5 5",
        className: "art-dash-flow-fast"
    }), __h("g", {
        strokeLinecap: "round",
        opacity: "0.9",
        strokeDasharray: "8 4",
        className: "art-dash-flow-fast"
    }, __h("polyline", {
        points: "97.6,66 139.2,60 222,42",
        fill: "none",
        stroke: "var(--danger)",
        strokeWidth: "2.3"
    }), __h("polyline", {
        points: "97.6,66 142.4,66 222,58",
        fill: "none",
        stroke: "var(--accent)",
        strokeWidth: "2.3"
    }), __h("polyline", {
        points: "97.6,66 145.6,72 222,74",
        fill: "none",
        stroke: "var(--warn)",
        strokeWidth: "2.2"
    }), __h("polyline", {
        points: "97.6,66 148.8,78 222,90",
        fill: "none",
        stroke: "var(--ok)",
        strokeWidth: "2.3"
    }), __h("polyline", {
        points: "97.6,66 152.0,84 222,107",
        fill: "none",
        stroke: "var(--highlight)",
        strokeWidth: "2.5"
    })), __h("polygon", {
        points: "120,24 72,114 168,114",
        fill: `url(#${uid}-glass)`,
        stroke: "var(--text)",
        strokeWidth: "1.6",
        strokeLinejoin: "round",
        opacity: "0.92"
    }), __h("line", {
        x1: "118",
        y1: "30",
        x2: "80",
        y2: "108",
        stroke: "var(--surface)",
        strokeWidth: "1.2",
        opacity: "0.35"
    }), __h("circle", {
        cx: "97.6",
        cy: "66",
        r: "3.4",
        fill: "var(--text)",
        className: "art-pulse-soft"
    }), __h("text", {
        x: "114",
        y: "128",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        opacity: "0.78"
    }, "n(λ)"), __h(PlateFrame, null));
}
function PhysicsOrbit({ uid }) {
    return __h("g", null, __h("defs", null, __h("radialGradient", {
        id: `${uid}-sun`,
        cx: "50%",
        cy: "50%",
        r: "50%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--accent)",
        stopOpacity: "0.95"
    }), __h("stop", {
        offset: "35%",
        stopColor: "var(--accent)",
        stopOpacity: "0.38"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--accent)",
        stopOpacity: "0"
    }))), [
        [
            34,
            30,
            1.0
        ],
        [
            202,
            26,
            1.2
        ],
        [
            58,
            118,
            0.9
        ],
        [
            190,
            112,
            1.0
        ],
        [
            160,
            22,
            0.8
        ],
        [
            42,
            72,
            0.8
        ]
    ].map(([x, y, r], i)=>__h("circle", {
            key: i,
            cx: x,
            cy: y,
            r: r,
            fill: "var(--muted)",
            className: "art-pulse-soft"
        })), __h("g", {
        transform: "rotate(-14 120 74)"
    }, __h("ellipse", {
        cx: "120",
        cy: "74",
        rx: "82",
        ry: "30",
        fill: "none",
        stroke: "var(--muted)",
        strokeWidth: "0.75",
        strokeDasharray: "4 4",
        className: "art-dash-flow",
        opacity: "0.58"
    }), __h("ellipse", {
        cx: "120",
        cy: "74",
        rx: "56",
        ry: "20",
        fill: "none",
        stroke: "var(--highlight)",
        strokeWidth: "0.95",
        strokeDasharray: "5 4",
        className: "art-dash-flow-rev",
        opacity: "0.65"
    }), __h("ellipse", {
        cx: "120",
        cy: "74",
        rx: "34",
        ry: "12.5",
        fill: "none",
        stroke: "var(--accent)",
        strokeWidth: "0.85",
        opacity: "0.62"
    }), __h(OrbitingBody, {
        cx: 120,
        cy: 74,
        rx: 34,
        ry: 12.5,
        duration: 7,
        delay: -1.2
    }, __h("circle", {
        cx: "0",
        cy: "0",
        r: "3.1",
        fill: "var(--highlight)"
    })), __h(OrbitingBody, {
        cx: 120,
        cy: 74,
        rx: 56,
        ry: 20,
        duration: 13,
        delay: -7.5,
        reverse: true
    }, __h("circle", {
        cx: "0",
        cy: "0",
        r: "3.6",
        fill: "var(--highlight)"
    })), __h(OrbitingBody, {
        cx: 120,
        cy: 74,
        rx: 82,
        ry: 30,
        duration: 22,
        delay: -2.5
    }, __h("ellipse", {
        cx: "0",
        cy: "0",
        rx: "11",
        ry: "3.2",
        fill: "none",
        stroke: "var(--accent)",
        strokeWidth: "0.95",
        opacity: "0.85",
        transform: "rotate(-18)"
    }), __h("circle", {
        cx: "0",
        cy: "0",
        r: "5.5",
        fill: "var(--surface)",
        stroke: "var(--accent)",
        strokeWidth: "1.2"
    }))), __h("circle", {
        cx: "120",
        cy: "74",
        r: "24",
        fill: `url(#${uid}-sun)`,
        className: "art-pulse-soft"
    }), __h("circle", {
        cx: "120",
        cy: "74",
        r: "7.5",
        fill: "var(--accent)"
    }), __h("text", {
        x: "26",
        y: "128",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        opacity: "0.75"
    }, "T² ∝ a³"), __h(PlateFrame, null));
}
function PhysicsPendulum({ uid }) {
    return __h("g", null, __h("defs", null, __h("radialGradient", {
        id: `${uid}-g`,
        cx: "50%",
        cy: "22%",
        r: "65%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--accent)",
        stopOpacity: "0.18"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--accent)",
        stopOpacity: "0"
    }))), __h("rect", {
        x: "0",
        y: "0",
        width: "240",
        height: "148",
        fill: `url(#${uid}-g)`
    }), __h("line", {
        x1: "76",
        y1: "22",
        x2: "164",
        y2: "22",
        stroke: "var(--text)",
        strokeWidth: "1.6",
        strokeLinecap: "round",
        opacity: "0.75"
    }), __h("circle", {
        cx: "120",
        cy: "22",
        r: "2.8",
        fill: "var(--accent)"
    }), __h("path", {
        d: "M 80 62 A 56 56 0 0 0 160 62",
        fill: "none",
        stroke: "var(--muted)",
        strokeWidth: "0.65",
        strokeDasharray: "3 3",
        className: "art-dash-flow",
        opacity: "0.5"
    }), __h("line", {
        x1: "120",
        y1: "22",
        x2: "120",
        y2: "96",
        stroke: "var(--muted)",
        strokeWidth: "0.55",
        strokeDasharray: "2.5 3",
        opacity: "0.4"
    }), __h("g", {
        className: "art-swing",
        style: {
            transformOrigin: '120px 22px'
        }
    }, __h("line", {
        x1: "120",
        y1: "22",
        x2: "120",
        y2: "88",
        stroke: "var(--accent)",
        strokeWidth: "1.7"
    }), __h("circle", {
        cx: "120",
        cy: "90",
        r: "9.5",
        fill: "var(--surface)",
        stroke: "var(--accent)",
        strokeWidth: "1.8"
    }), __h("circle", {
        cx: "120",
        cy: "90",
        r: "4.8",
        fill: "var(--accent)",
        opacity: "0.4",
        className: "art-pulse-soft"
    })), __h("path", {
        d: "M 24 122 Q 48 106 72 122 T 120 122 T 168 122 T 216 122",
        fill: "none",
        stroke: "var(--highlight)",
        strokeWidth: "1.5",
        strokeDasharray: "5 3",
        className: "art-dash-flow-fast"
    }), __h("line", {
        x1: "20",
        y1: "122",
        x2: "220",
        y2: "122",
        stroke: "var(--muted)",
        strokeWidth: "0.45",
        opacity: "0.32"
    }), __h(PlateFrame, null));
}
function PhysicsMagnet({ uid }) {
    return __h("g", null, __h("defs", null, __h("radialGradient", {
        id: `${uid}-g`,
        cx: "50%",
        cy: "50%",
        r: "54%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--highlight)",
        stopOpacity: "0.2"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--accent)",
        stopOpacity: "0"
    }))), __h("rect", {
        x: "0",
        y: "0",
        width: "240",
        height: "148",
        fill: `url(#${uid}-g)`
    }), __h("g", {
        fill: "none",
        strokeLinecap: "round",
        strokeDasharray: "6 4"
    }, __h("path", {
        d: "M 96 68 C 72 28, 168 28, 144 68",
        stroke: "var(--accent)",
        strokeWidth: "1.4",
        className: "art-dash-flow-fast"
    }), __h("path", {
        d: "M 96 80 C 72 120, 168 120, 144 80",
        stroke: "var(--accent)",
        strokeWidth: "1.4",
        className: "art-dash-flow-fast"
    }), __h("path", {
        d: "M 90 66 C 46 6, 194 6, 150 66",
        stroke: "var(--highlight)",
        strokeWidth: "1.15",
        className: "art-dash-flow",
        opacity: "0.8"
    }), __h("path", {
        d: "M 90 82 C 46 142, 194 142, 150 82",
        stroke: "var(--highlight)",
        strokeWidth: "1.15",
        className: "art-dash-flow",
        opacity: "0.8"
    }), __h("path", {
        d: "M 86 68 C 20 2, 220 2, 154 68",
        stroke: "var(--muted)",
        strokeWidth: "0.8",
        className: "art-dash-flow",
        opacity: "0.55"
    }), __h("path", {
        d: "M 86 80 C 20 146, 220 146, 154 80",
        stroke: "var(--muted)",
        strokeWidth: "0.8",
        className: "art-dash-flow",
        opacity: "0.55"
    })), __h("rect", {
        x: "86",
        y: "62",
        width: "34",
        height: "24",
        rx: "3",
        fill: "var(--accent)",
        opacity: "0.9"
    }), __h("rect", {
        x: "120",
        y: "62",
        width: "34",
        height: "24",
        rx: "3",
        fill: "var(--highlight)",
        opacity: "0.88"
    }), __h("text", {
        x: "99",
        y: "78",
        fill: "var(--accent-ink)",
        fontSize: "11",
        fontFamily: "Georgia, serif",
        fontWeight: "700"
    }, "N"), __h("text", {
        x: "133",
        y: "78",
        fill: "var(--accent-ink)",
        fontSize: "11",
        fontFamily: "Georgia, serif",
        fontWeight: "700"
    }, "S"), __h(PlateFrame, null));
}
function PhysicsInterference({ uid }) {
    const radii = [
        16,
        30,
        44,
        58,
        72
    ];
    return __h("g", null, __h("defs", null, __h("radialGradient", {
        id: `${uid}-g`,
        cx: "50%",
        cy: "50%",
        r: "54%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--highlight)",
        stopOpacity: "0.18"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--accent)",
        stopOpacity: "0"
    }))), __h("rect", {
        x: "0",
        y: "0",
        width: "240",
        height: "148",
        fill: `url(#${uid}-g)`
    }), radii.map((r, i)=>__h("g", {
            key: r,
            fill: "none"
        }, __h("circle", {
            cx: "88",
            cy: "74",
            r: r,
            stroke: "var(--accent)",
            strokeWidth: "0.95",
            strokeDasharray: "4 4",
            className: "art-dash-flow",
            opacity: 0.85 - i * 0.13
        }), __h("circle", {
            cx: "152",
            cy: "74",
            r: r,
            stroke: "var(--highlight)",
            strokeWidth: "0.95",
            strokeDasharray: "4 4",
            className: "art-dash-flow",
            opacity: 0.85 - i * 0.13
        }))), __h("circle", {
        cx: "88",
        cy: "74",
        r: "3.5",
        fill: "var(--accent)",
        className: "art-pulse-soft"
    }), __h("circle", {
        cx: "152",
        cy: "74",
        r: "3.5",
        fill: "var(--highlight)",
        className: "art-pulse-soft"
    }), __h("text", {
        x: "24",
        y: "128",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        opacity: "0.75"
    }, "Δφ = 2πk"), __h(PlateFrame, null));
}
function PhysicsGravityWell({ uid }) {
    return __h("g", null, __h("defs", null, __h("radialGradient", {
        id: `${uid}-well`,
        cx: "50%",
        cy: "46%",
        r: "48%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--accent)",
        stopOpacity: "0.55"
    }), __h("stop", {
        offset: "50%",
        stopColor: "var(--highlight)",
        stopOpacity: "0.14"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--accent)",
        stopOpacity: "0"
    }))), __h("rect", {
        x: "0",
        y: "0",
        width: "240",
        height: "148",
        fill: `url(#${uid}-well)`
    }), __h("g", {
        fill: "none",
        stroke: "var(--muted)",
        strokeWidth: "0.75",
        opacity: "0.55"
    }, __h("path", {
        d: "M 30 56 Q 120 74 210 56",
        strokeDasharray: "4 3",
        className: "art-dash-flow"
    }), __h("path", {
        d: "M 42 74 Q 120 112 198 74"
    }), __h("path", {
        d: "M 64 90 Q 120 132 176 90",
        stroke: "var(--highlight)"
    }), __h("path", {
        d: "M 88 106 Q 120 138 152 106",
        stroke: "var(--accent)"
    }), __h("ellipse", {
        cx: "120",
        cy: "54",
        rx: "84",
        ry: "18",
        strokeDasharray: "3 4",
        className: "art-dash-flow-rev"
    }), __h("ellipse", {
        cx: "120",
        cy: "68",
        rx: "52",
        ry: "11",
        stroke: "var(--highlight)"
    }), __h("ellipse", {
        cx: "120",
        cy: "84",
        rx: "28",
        ry: "6.5",
        stroke: "var(--accent)"
    })), __h(OrbitingBody, {
        cx: 120,
        cy: 68,
        rx: 52,
        ry: 11,
        duration: 9,
        delay: -1.5
    }, __h("circle", {
        cx: "0",
        cy: "0",
        r: "2.7",
        fill: "var(--highlight)"
    })), __h("circle", {
        cx: "120",
        cy: "54",
        r: "10",
        fill: "var(--accent)",
        opacity: "0.92",
        className: "art-pulse-soft"
    }), __h("circle", {
        cx: "117",
        cy: "51",
        r: "2.4",
        fill: "var(--surface)",
        opacity: "0.5"
    }), __h("text", {
        x: "24",
        y: "128",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        opacity: "0.75"
    }, "Gμν = 8πTμν"), __h(PlateFrame, null));
}
function PhysicsFoucault({ uid }) {
    const spokes = [
        0,
        30,
        60,
        90,
        120,
        150
    ];
    return __h("g", null, __h("defs", null, __h("radialGradient", {
        id: `${uid}-g`,
        cx: "50%",
        cy: "50%",
        r: "50%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--accent)",
        stopOpacity: "0.18"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--accent)",
        stopOpacity: "0"
    }))), __h("rect", {
        x: "0",
        y: "0",
        width: "240",
        height: "148",
        fill: `url(#${uid}-g)`
    }), __h("circle", {
        cx: "120",
        cy: "74",
        r: "54",
        fill: "none",
        stroke: "var(--muted)",
        strokeWidth: "0.7",
        opacity: "0.5"
    }), __h("circle", {
        cx: "120",
        cy: "74",
        r: "46",
        fill: "none",
        stroke: "var(--highlight)",
        strokeWidth: "0.75",
        strokeDasharray: "3 4",
        className: "art-dash-flow",
        opacity: "0.65"
    }), __h("g", {
        className: "art-spin-slow",
        style: {
            transformOrigin: '120px 74px'
        }
    }, spokes.map((deg)=>__h("line", {
            key: deg,
            x1: "120",
            y1: "22",
            x2: "120",
            y2: "126",
            stroke: "var(--muted)",
            strokeWidth: "0.55",
            opacity: "0.4",
            transform: `rotate(${deg} 120 74)`
        })), __h("line", {
        x1: "120",
        y1: "22",
        x2: "120",
        y2: "126",
        stroke: "var(--accent)",
        strokeWidth: "1.6",
        strokeDasharray: "5 3",
        className: "art-dash-flow-fast"
    }), __h("g", {
        className: "art-rise"
    }, __h("circle", {
        cx: "120",
        cy: "74",
        r: "5.5",
        fill: "var(--surface)",
        stroke: "var(--accent)",
        strokeWidth: "1.8"
    }))), __h("circle", {
        cx: "120",
        cy: "74",
        r: "2",
        fill: "var(--highlight)",
        className: "art-pulse-soft"
    }), __h("text", {
        x: "174",
        y: "128",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        opacity: "0.75"
    }, "Ω sin φ"), __h(PlateFrame, null));
}
function PhysicsTunneling({ uid }) {
    return __h("g", null, __h("defs", null, __h("linearGradient", {
        id: `${uid}-b`,
        x1: "0%",
        y1: "0%",
        x2: "0%",
        y2: "100%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--accent)",
        stopOpacity: "0.34"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--accent)",
        stopOpacity: "0.06"
    }))), __h("line", {
        x1: "18",
        y1: "98",
        x2: "222",
        y2: "98",
        stroke: "var(--muted)",
        strokeWidth: "0.6",
        opacity: "0.45"
    }), __h("line", {
        x1: "18",
        y1: "74",
        x2: "222",
        y2: "74",
        stroke: "var(--muted)",
        strokeWidth: "0.4",
        strokeDasharray: "2 3",
        opacity: "0.32"
    }), __h("rect", {
        x: "108",
        y: "34",
        width: "24",
        height: "64",
        rx: "2",
        fill: `url(#${uid}-b)`,
        stroke: "var(--accent)",
        strokeWidth: "1.1"
    }), __h("path", {
        d: "M 18 74 Q 27 46 36 74 T 54 74 T 72 74 T 90 74 T 108 74",
        fill: "none",
        stroke: "var(--highlight)",
        strokeWidth: "1.9",
        strokeDasharray: "5 3",
        className: "art-dash-flow-fast"
    }), __h("path", {
        d: "M 108 74 Q 116 83 132 86",
        fill: "none",
        stroke: "var(--accent)",
        strokeWidth: "1.5",
        strokeDasharray: "3 3",
        className: "art-dash-flow-fast"
    }), __h("path", {
        d: "M 132 86 Q 141 76 150 86 T 168 86 T 186 86 T 204 86 T 222 86",
        fill: "none",
        stroke: "var(--ok)",
        strokeWidth: "1.6",
        strokeDasharray: "4 3",
        className: "art-dash-flow-fast"
    }), __h("circle", {
        cx: "54",
        cy: "74",
        r: "2.8",
        fill: "var(--highlight)",
        className: "art-pulse-soft"
    }), __h("circle", {
        cx: "186",
        cy: "86",
        r: "2.2",
        fill: "var(--ok)",
        className: "art-pulse-soft"
    }), __h("text", {
        x: "112",
        y: "27",
        fill: "var(--accent)",
        fontSize: "7.5",
        fontFamily: "Georgia, serif",
        fontStyle: "italic"
    }, "V₀"), __h("text", {
        x: "24",
        y: "128",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        opacity: "0.75"
    }, "ψ(x) · e⁻ᵏˣ"), __h(PlateFrame, null));
}
function PhysicsEMWave({ uid }) {
    return __h("g", null, __h("defs", null, __h("radialGradient", {
        id: `${uid}-g`,
        cx: "50%",
        cy: "50%",
        r: "54%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--accent)",
        stopOpacity: "0.14"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--accent)",
        stopOpacity: "0"
    }))), __h("rect", {
        x: "0",
        y: "0",
        width: "240",
        height: "148",
        fill: `url(#${uid}-g)`
    }), __h("line", {
        x1: "20",
        y1: "74",
        x2: "220",
        y2: "74",
        stroke: "var(--muted)",
        strokeWidth: "0.75",
        opacity: "0.5"
    }), __h("path", {
        d: "M 24 74 Q 48 20 72 74 T 120 74 T 168 74 T 216 74",
        fill: "none",
        stroke: "var(--accent)",
        strokeWidth: "2",
        strokeDasharray: "6 3",
        className: "art-dash-flow-fast"
    }), __h("path", {
        d: "M 24 74 Q 48 52 72 74 T 120 74 T 168 74 T 216 74",
        fill: "none",
        stroke: "var(--highlight)",
        strokeWidth: "1.8",
        strokeDasharray: "4 4",
        className: "art-dash-flow-fast",
        opacity: "0.88"
    }), __h("g", {
        stroke: "var(--accent)",
        strokeWidth: "0.8",
        opacity: "0.5",
        className: "art-pulse-soft"
    }, __h("line", {
        x1: "48",
        y1: "74",
        x2: "48",
        y2: "48"
    }), __h("line", {
        x1: "96",
        y1: "74",
        x2: "96",
        y2: "100"
    }), __h("line", {
        x1: "144",
        y1: "74",
        x2: "144",
        y2: "48"
    }), __h("line", {
        x1: "192",
        y1: "74",
        x2: "192",
        y2: "100"
    })), __h("text", {
        x: "36",
        y: "34",
        fill: "var(--accent)",
        fontSize: "9",
        fontFamily: "Georgia, serif",
        fontStyle: "italic"
    }, "E⃗"), __h("text", {
        x: "58",
        y: "60",
        fill: "var(--highlight)",
        fontSize: "9",
        fontFamily: "Georgia, serif",
        fontStyle: "italic"
    }, "B⃗"), __h("text", {
        x: "190",
        y: "128",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        opacity: "0.75"
    }, "c = λν"), __h(PlateFrame, null));
}
function PhysicsLens({ uid }) {
    return __h("g", null, __h("defs", null, __h("linearGradient", {
        id: `${uid}-l`,
        x1: "0%",
        y1: "0%",
        x2: "100%",
        y2: "0%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--highlight)",
        stopOpacity: "0.28"
    }), __h("stop", {
        offset: "50%",
        stopColor: "var(--surface)",
        stopOpacity: "0.2"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--accent)",
        stopOpacity: "0.26"
    })), __h("radialGradient", {
        id: `${uid}-f`,
        cx: "50%",
        cy: "50%",
        r: "50%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--accent)",
        stopOpacity: "0.5"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--accent)",
        stopOpacity: "0"
    }))), __h("line", {
        x1: "18",
        y1: "74",
        x2: "222",
        y2: "74",
        stroke: "var(--muted)",
        strokeWidth: "0.6",
        strokeDasharray: "3 3",
        opacity: "0.45"
    }), __h("path", {
        d: "M 110 22 Q 138 74 110 126 Q 82 74 110 22 Z",
        fill: `url(#${uid}-l)`,
        stroke: "var(--highlight)",
        strokeWidth: "1.5"
    }), __h("g", {
        fill: "none",
        stroke: "var(--accent)",
        strokeWidth: "1.25",
        strokeDasharray: "5 4",
        className: "art-dash-flow-fast"
    }, __h("polyline", {
        points: "20,42 110,42 182,74 220,90.9"
    }), __h("polyline", {
        points: "20,58 110,58 182,74 220,82.4"
    }), __h("polyline", {
        points: "20,90 110,90 182,74 220,65.6"
    }), __h("polyline", {
        points: "20,106 110,106 182,74 220,57.1"
    })), __h("circle", {
        cx: "182",
        cy: "74",
        r: "14",
        fill: `url(#${uid}-f)`,
        className: "art-pulse-soft"
    }), __h("circle", {
        cx: "182",
        cy: "74",
        r: "3",
        fill: "var(--accent)"
    }), __h("text", {
        x: "178",
        y: "96",
        fill: "var(--accent)",
        fontSize: "9.5",
        fontFamily: "Georgia, serif",
        fontStyle: "italic"
    }, "F"), __h(PlateFrame, null));
}
function PhysicsResonance({ uid }) {
    return __h("g", null, __h("defs", null, __h("radialGradient", {
        id: `${uid}-g`,
        cx: "50%",
        cy: "50%",
        r: "54%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--highlight)",
        stopOpacity: "0.18"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--highlight)",
        stopOpacity: "0"
    }))), __h("rect", {
        x: "0",
        y: "0",
        width: "240",
        height: "148",
        fill: `url(#${uid}-g)`
    }), __h("line", {
        x1: "28",
        y1: "74",
        x2: "212",
        y2: "74",
        stroke: "var(--muted)",
        strokeWidth: "0.6",
        opacity: "0.4"
    }), __h("path", {
        d: "M 28 74 Q 120 18 212 74",
        fill: "none",
        stroke: "var(--muted)",
        strokeWidth: "0.8",
        strokeDasharray: "3 4",
        className: "art-dash-flow",
        opacity: "0.5"
    }), __h("path", {
        d: "M 28 74 Q 120 130 212 74",
        fill: "none",
        stroke: "var(--muted)",
        strokeWidth: "0.8",
        strokeDasharray: "3 4",
        className: "art-dash-flow-rev",
        opacity: "0.5"
    }), __h("path", {
        d: "M 28 74 Q 74 24 120 74 T 212 74",
        fill: "none",
        stroke: "var(--accent)",
        strokeWidth: "1.9",
        className: "art-pulse-soft"
    }), __h("path", {
        d: "M 28 74 Q 74 124 120 74 T 212 74",
        fill: "none",
        stroke: "var(--highlight)",
        strokeWidth: "1.5",
        strokeDasharray: "5 3",
        className: "art-dash-flow-fast",
        opacity: "0.85"
    }), [
        28,
        120,
        212
    ].map((cx)=>__h("circle", {
            key: cx,
            cx: cx,
            cy: "74",
            r: "3.5",
            fill: "var(--surface)",
            stroke: "var(--accent)",
            strokeWidth: "1.6"
        })), __h("text", {
        x: "24",
        y: "128",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        opacity: "0.75"
    }, "L = n·λ/2"), __h(PlateFrame, null));
}
function PhysicsDecay({ uid }) {
    return __h("g", null, __h("defs", null, __h("radialGradient", {
        id: `${uid}-g`,
        cx: "50%",
        cy: "50%",
        r: "48%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--accent)",
        stopOpacity: "0.45"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--accent)",
        stopOpacity: "0"
    }))), __h("rect", {
        x: "0",
        y: "0",
        width: "240",
        height: "148",
        fill: `url(#${uid}-g)`
    }), __h("g", {
        className: "art-spin-slow",
        style: {
            transformOrigin: '120px 74px'
        }
    }, __h("circle", {
        cx: "120",
        cy: "74",
        r: "52",
        fill: "none",
        stroke: "var(--muted)",
        strokeWidth: "0.6",
        strokeDasharray: "3 5",
        className: "art-dash-flow",
        opacity: "0.45"
    }), __h("circle", {
        cx: "120",
        cy: "74",
        r: "34",
        fill: "none",
        stroke: "var(--highlight)",
        strokeWidth: "0.75",
        strokeDasharray: "5 4",
        className: "art-dash-flow-rev",
        opacity: "0.6"
    })), __h("g", {
        stroke: "var(--accent)",
        strokeWidth: "1.3",
        strokeDasharray: "4 4",
        className: "art-dash-flow-fast",
        opacity: "0.85"
    }, __h("line", {
        x1: "120",
        y1: "74",
        x2: "188",
        y2: "34"
    }), __h("line", {
        x1: "120",
        y1: "74",
        x2: "54",
        y2: "42",
        stroke: "var(--highlight)"
    }), __h("line", {
        x1: "120",
        y1: "74",
        x2: "176",
        y2: "112",
        stroke: "var(--ok)"
    })), __h("circle", {
        cx: "188",
        cy: "34",
        r: "3",
        fill: "var(--accent)",
        className: "art-pulse-soft"
    }), __h("circle", {
        cx: "54",
        cy: "42",
        r: "2.6",
        fill: "var(--highlight)",
        className: "art-pulse-soft"
    }), __h("circle", {
        cx: "176",
        cy: "112",
        r: "2.6",
        fill: "var(--ok)",
        className: "art-pulse-soft"
    }), __h("circle", {
        cx: "120",
        cy: "74",
        r: "8.5",
        fill: "var(--accent)",
        className: "art-pulse-soft"
    }), __h("circle", {
        cx: "117",
        cy: "71",
        r: "2.6",
        fill: "var(--highlight)"
    }), __h("text", {
        x: "24",
        y: "128",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        opacity: "0.75"
    }, "N = N₀·2⁻ᵗ/ᵀ"), __h(PlateFrame, null));
}
function PhysicsProjectile({ uid }) {
    return __h("g", null, __h("defs", null, __h("radialGradient", {
        id: `${uid}-g`,
        cx: "50%",
        cy: "62%",
        r: "54%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--accent)",
        stopOpacity: "0.18"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--accent)",
        stopOpacity: "0"
    }))), __h("rect", {
        x: "0",
        y: "0",
        width: "240",
        height: "148",
        fill: `url(#${uid}-g)`
    }), __h("line", {
        x1: "22",
        y1: "112",
        x2: "218",
        y2: "112",
        stroke: "var(--muted)",
        strokeWidth: "0.75",
        opacity: "0.55"
    }), __h("line", {
        x1: "120",
        y1: "42",
        x2: "120",
        y2: "112",
        stroke: "var(--muted)",
        strokeWidth: "0.65",
        strokeDasharray: "3 3",
        opacity: "0.48"
    }), __h("text", {
        x: "124",
        y: "80",
        fill: "var(--muted)",
        fontSize: "7.5",
        fontFamily: "Georgia, serif",
        fontStyle: "italic"
    }, "h"), __h("path", {
        d: "M 34 112 Q 120 -28 206 112",
        fill: "none",
        stroke: "var(--accent)",
        strokeWidth: "2",
        strokeLinecap: "round"
    }), __h("path", {
        d: "M 34 112 Q 120 -28 206 112",
        fill: "none",
        stroke: "var(--highlight)",
        strokeWidth: "1.2",
        strokeDasharray: "6 4",
        className: "art-dash-flow-fast"
    }), __h("line", {
        x1: "34",
        y1: "112",
        x2: "55",
        y2: "78",
        stroke: "var(--highlight)",
        strokeWidth: "1.5",
        strokeLinecap: "round"
    }), __h("polygon", {
        points: "55,78 49,81 54,85",
        fill: "var(--highlight)"
    }), __h("text", {
        x: "41",
        y: "72",
        fill: "var(--highlight)",
        fontSize: "7.5",
        fontFamily: "Georgia, serif",
        fontStyle: "italic"
    }, "v⃗₀"), __h("path", {
        d: "M 52 112 A 18 18 0 0 0 43.5 96.7",
        fill: "none",
        stroke: "var(--accent)",
        strokeWidth: "0.9"
    }), __h("text", {
        x: "55",
        y: "106",
        fill: "var(--accent)",
        fontSize: "7.5",
        fontFamily: "Georgia, serif",
        fontStyle: "italic"
    }, "α"), __h("circle", {
        cx: "120",
        cy: "42",
        r: "3",
        fill: "var(--accent)",
        className: "art-pulse-soft"
    }), __h("circle", {
        cx: "34",
        cy: "112",
        r: "2.6",
        fill: "var(--highlight)"
    }), __h("circle", {
        cx: "206",
        cy: "112",
        r: "2.6",
        fill: "var(--accent)"
    }), __h("text", {
        x: "24",
        y: "128",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        opacity: "0.75"
    }, "L = v₀² sin 2α / g"), __h(PlateFrame, null));
}
function PhysicsDoppler({ uid }) {
    const waves = [
        {
            cx: 148,
            r: 14
        },
        {
            cx: 136,
            r: 28
        },
        {
            cx: 124,
            r: 42
        },
        {
            cx: 112,
            r: 56
        },
        {
            cx: 100,
            r: 70
        }
    ];
    return __h("g", null, __h("defs", null, __h("radialGradient", {
        id: `${uid}-g`,
        cx: "62%",
        cy: "50%",
        r: "48%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--highlight)",
        stopOpacity: "0.2"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--highlight)",
        stopOpacity: "0"
    }))), __h("rect", {
        x: "0",
        y: "0",
        width: "240",
        height: "148",
        fill: `url(#${uid}-g)`
    }), waves.map((w, i)=>__h("circle", {
            key: i,
            cx: w.cx,
            cy: "74",
            r: w.r,
            fill: "none",
            stroke: i < 2 ? 'var(--highlight)' : 'var(--accent)',
            strokeWidth: "1.05",
            strokeDasharray: "5 4",
            className: "art-dash-flow-fast",
            opacity: 0.92 - i * 0.14
        })), __h("line", {
        x1: "160",
        y1: "74",
        x2: "188",
        y2: "74",
        stroke: "var(--highlight)",
        strokeWidth: "1.4"
    }), __h("polygon", {
        points: "188,74 182,70.5 182,77.5",
        fill: "var(--highlight)"
    }), __h("circle", {
        cx: "160",
        cy: "74",
        r: "4",
        fill: "var(--accent)",
        className: "art-pulse-soft"
    }), __h("text", {
        x: "172",
        y: "67",
        fill: "var(--highlight)",
        fontSize: "7.5",
        fontFamily: "Georgia, serif",
        fontStyle: "italic"
    }, "vₛ"), __h("text", {
        x: "24",
        y: "128",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        opacity: "0.75"
    }, "f′ = f · v/(v ∓ vₛ)"), __h(PlateFrame, null));
}
function PhysicsBuoyancy({ uid }) {
    return __h("g", null, __h("defs", null, __h("linearGradient", {
        id: `${uid}-w`,
        x1: "0%",
        y1: "0%",
        x2: "0%",
        y2: "100%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--highlight)",
        stopOpacity: "0.32"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--accent)",
        stopOpacity: "0.16"
    }))), __h("path", {
        d: "M 62 34 V 118 H 178 V 34",
        fill: "none",
        stroke: "var(--text)",
        strokeWidth: "1.5",
        strokeLinejoin: "round",
        opacity: "0.82"
    }), __h("rect", {
        x: "64",
        y: "62",
        width: "112",
        height: "54",
        fill: `url(#${uid}-w)`
    }), __h("path", {
        d: "M 64 62 Q 92 56 120 62 T 176 62",
        fill: "none",
        stroke: "var(--highlight)",
        strokeWidth: "1.4",
        strokeDasharray: "5 3",
        className: "art-dash-flow-fast"
    }), __h("g", {
        className: "art-float"
    }, __h("rect", {
        x: "96",
        y: "44",
        width: "48",
        height: "34",
        rx: "2",
        fill: "var(--surface)",
        stroke: "var(--accent)",
        strokeWidth: "1.6"
    }), __h("line", {
        x1: "112",
        y1: "62",
        x2: "112",
        y2: "24",
        stroke: "var(--ok)",
        strokeWidth: "1.7",
        strokeLinecap: "round"
    }), __h("polygon", {
        points: "112,24 108,31 116,31",
        fill: "var(--ok)"
    }), __h("text", {
        x: "97",
        y: "29",
        fill: "var(--ok)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic"
    }, "Fₐ"), __h("line", {
        x1: "128",
        y1: "62",
        x2: "128",
        y2: "102",
        stroke: "var(--accent)",
        strokeWidth: "1.7",
        strokeLinecap: "round"
    }), __h("polygon", {
        points: "128,102 124,95 132,95",
        fill: "var(--accent)"
    }), __h("text", {
        x: "133",
        y: "99",
        fill: "var(--accent)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic"
    }, "mg")), __h("text", {
        x: "24",
        y: "132",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        opacity: "0.75"
    }, "Fₐ = ρgV"), __h(PlateFrame, null));
}
function PhysicsCircuit({ uid }) {
    return __h("g", null, __h("defs", null, __h("radialGradient", {
        id: `${uid}-g`,
        cx: "50%",
        cy: "50%",
        r: "54%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--accent)",
        stopOpacity: "0.16"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--accent)",
        stopOpacity: "0"
    }))), __h("rect", {
        x: "0",
        y: "0",
        width: "240",
        height: "148",
        fill: `url(#${uid}-g)`
    }), __h("path", {
        d: "M 62 50 V 34 H 178 V 68 M 178 80 V 114 H 62 V 98",
        fill: "none",
        stroke: "var(--muted)",
        strokeWidth: "1.3",
        opacity: "0.72"
    }), __h("path", {
        d: "M 62 50 V 34 H 178 V 68 M 178 80 V 114 H 62 V 98",
        fill: "none",
        stroke: "var(--accent)",
        strokeWidth: "1.6",
        strokeDasharray: "5 4",
        className: "art-dash-flow-fast"
    }), __h("path", {
        d: "M 62 50 C 48 50, 48 62, 62 62 C 48 62, 48 74, 62 74 C 48 74, 48 86, 62 86 C 48 86, 48 98, 62 98",
        fill: "none",
        stroke: "var(--highlight)",
        strokeWidth: "1.9",
        strokeLinecap: "round"
    }), __h("text", {
        x: "36",
        y: "77",
        fill: "var(--highlight)",
        fontSize: "9.5",
        fontFamily: "Georgia, serif",
        fontStyle: "italic"
    }, "L"), __h("line", {
        x1: "164",
        y1: "68",
        x2: "192",
        y2: "68",
        stroke: "var(--accent)",
        strokeWidth: "2.2",
        strokeLinecap: "round"
    }), __h("line", {
        x1: "164",
        y1: "80",
        x2: "192",
        y2: "80",
        stroke: "var(--accent)",
        strokeWidth: "2.2",
        strokeLinecap: "round"
    }), __h("text", {
        x: "198",
        y: "78",
        fill: "var(--accent)",
        fontSize: "9.5",
        fontFamily: "Georgia, serif",
        fontStyle: "italic"
    }, "C"), __h("circle", {
        cx: "120",
        cy: "34",
        r: "2.6",
        fill: "var(--highlight)",
        className: "art-pulse-soft"
    }), __h("circle", {
        cx: "120",
        cy: "114",
        r: "2.6",
        fill: "var(--accent)",
        className: "art-pulse-soft"
    }), __h("text", {
        x: "90",
        y: "130",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        opacity: "0.75"
    }, "ω = 1 / √(LC)"), __h(PlateFrame, null));
}
const PHYSICS_PLATES = [
    {
        id: 'phys_prism',
        subject: 'physics',
        title: loc('Дисперсия света', 'Дисперсія світла', 'Prism dispersion'),
        render: (uid)=>__h(PhysicsPrism, {
                uid: uid
            })
    },
    {
        id: 'phys_orbit',
        subject: 'physics',
        title: loc('Небесная механика', 'Небесна механіка', 'Celestial mechanics'),
        render: (uid)=>__h(PhysicsOrbit, {
                uid: uid
            })
    },
    {
        id: 'phys_pendulum',
        subject: 'physics',
        title: loc('Маятник и волны', 'Маятник і хвилі', 'Pendulum & waves'),
        render: (uid)=>__h(PhysicsPendulum, {
                uid: uid
            })
    },
    {
        id: 'phys_magnet',
        subject: 'physics',
        title: loc('Дипольное поле', 'Дипольне поле', 'Dipole field'),
        render: (uid)=>__h(PhysicsMagnet, {
                uid: uid
            })
    },
    {
        id: 'phys_interference',
        subject: 'physics',
        title: loc('Интерференция волн', 'Інтерференція хвиль', 'Wave interference'),
        render: (uid)=>__h(PhysicsInterference, {
                uid: uid
            })
    },
    {
        id: 'phys_gravity',
        subject: 'physics',
        title: loc('Искривление пространства', 'Викривлення простору', 'Spacetime curvature'),
        render: (uid)=>__h(PhysicsGravityWell, {
                uid: uid
            })
    },
    {
        id: 'phys_foucault',
        subject: 'physics',
        title: loc('Маятник Фуко', 'Маятник Фуко', 'Foucault pendulum'),
        render: (uid)=>__h(PhysicsFoucault, {
                uid: uid
            })
    },
    {
        id: 'phys_tunnel',
        subject: 'physics',
        title: loc('Квантовый барьер', 'Квантовий бар’єр', 'Quantum tunneling'),
        render: (uid)=>__h(PhysicsTunneling, {
                uid: uid
            })
    },
    {
        id: 'phys_em',
        subject: 'physics',
        title: loc('Электромагнитная волна', 'Електромагнітна хвиля', 'Electromagnetic wave'),
        render: (uid)=>__h(PhysicsEMWave, {
                uid: uid
            })
    },
    {
        id: 'phys_lens',
        subject: 'physics',
        title: loc('Собирающая линза', 'Збиральна лінза', 'Convex lens'),
        render: (uid)=>__h(PhysicsLens, {
                uid: uid
            })
    },
    {
        id: 'phys_resonance',
        subject: 'physics',
        title: loc('Стоячая волна', 'Стояча хвиля', 'Standing wave'),
        render: (uid)=>__h(PhysicsResonance, {
                uid: uid
            })
    },
    {
        id: 'phys_decay',
        subject: 'physics',
        title: loc('Атомный распад', 'Атомний розпад', 'Radioactive decay'),
        render: (uid)=>__h(PhysicsDecay, {
                uid: uid
            })
    },
    {
        id: 'phys_projectile',
        subject: 'physics',
        title: loc('Баллистика', 'Балістика', 'Projectile motion'),
        render: (uid)=>__h(PhysicsProjectile, {
                uid: uid
            })
    },
    {
        id: 'phys_doppler',
        subject: 'physics',
        title: loc('Эффект Доплера', 'Ефект Доплера', 'Doppler effect'),
        render: (uid)=>__h(PhysicsDoppler, {
                uid: uid
            })
    },
    {
        id: 'phys_buoyancy',
        subject: 'physics',
        title: loc('Закон Архимеда', 'Закон Архімеда', 'Buoyancy force'),
        render: (uid)=>__h(PhysicsBuoyancy, {
                uid: uid
            })
    },
    {
        id: 'phys_circuit',
        subject: 'physics',
        title: loc('Колебательный контур', 'Коливальний контур', 'LC oscillator'),
        render: (uid)=>__h(PhysicsCircuit, {
                uid: uid
            })
    }
];


// === chemistryPlates.tsx ===
function ChemBenzene({ uid }) {
    const outerPts = [
        0,
        1,
        2,
        3,
        4,
        5
    ].map((i)=>{
        const a = Math.PI / 3 * i - Math.PI / 2;
        return [
            120 + 38 * Math.cos(a),
            74 + 38 * Math.sin(a)
        ];
    });
    const branchPts = [
        0,
        1,
        2,
        3,
        4,
        5
    ].map((i)=>{
        const a = Math.PI / 3 * i - Math.PI / 2;
        return [
            120 + 55 * Math.cos(a),
            74 + 55 * Math.sin(a)
        ];
    });
    return __h("g", null, __h("defs", null, __h("radialGradient", {
        id: `${uid}-g`,
        cx: "50%",
        cy: "50%",
        r: "46%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--ok)",
        stopOpacity: "0.24"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--ok)",
        stopOpacity: "0"
    }))), __h("rect", {
        x: "0",
        y: "0",
        width: "240",
        height: "148",
        fill: `url(#${uid}-g)`
    }), __h("circle", {
        cx: "120",
        cy: "74",
        r: "56",
        fill: "none",
        stroke: "var(--muted)",
        strokeWidth: "0.55",
        strokeDasharray: "3 5",
        className: "art-dash-flow",
        opacity: "0.45"
    }), outerPts.map(([x1, y1], i)=>{
        const [x2, y2] = branchPts[i];
        return __h("g", {
            key: i
        }, __h("line", {
            x1: x1,
            y1: y1,
            x2: x2,
            y2: y2,
            stroke: "var(--muted)",
            strokeWidth: "1",
            opacity: "0.65"
        }), __h("circle", {
            cx: x2,
            cy: y2,
            r: "2.9",
            fill: "var(--highlight)",
            className: "art-pulse-soft"
        }));
    }), __h("polygon", {
        points: outerPts.map(([x, y])=>`${x.toFixed(1)},${y.toFixed(1)}`).join(' '),
        fill: "var(--surface)",
        fillOpacity: "0.25",
        stroke: "var(--accent)",
        strokeWidth: "1.9",
        strokeLinejoin: "round"
    }), __h("circle", {
        cx: "120",
        cy: "74",
        r: "24",
        fill: "none",
        stroke: "var(--ok)",
        strokeWidth: "1.8",
        strokeDasharray: "6 4",
        className: "art-dash-flow-fast"
    }), __h("circle", {
        cx: "120",
        cy: "74",
        r: "15",
        fill: "var(--ok)",
        opacity: "0.1",
        className: "art-pulse-soft"
    }), outerPts.map(([x, y], i)=>__h("circle", {
            key: `c-${i}`,
            cx: x,
            cy: y,
            r: "3.2",
            fill: "var(--surface)",
            stroke: "var(--accent)",
            strokeWidth: "1.4"
        })), __h("text", {
        x: "26",
        y: "128",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        opacity: "0.75"
    }, "C₆H₆"), __h(PlateFrame, null));
}
function ChemFlask({ uid }) {
    return __h("g", null, __h("defs", null, __h("linearGradient", {
        id: `${uid}-liq`,
        x1: "0%",
        y1: "0%",
        x2: "0%",
        y2: "100%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--highlight)",
        stopOpacity: "0.48"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--ok)",
        stopOpacity: "0.28"
    })), __h("radialGradient", {
        id: `${uid}-glow`,
        cx: "50%",
        cy: "68%",
        r: "48%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--ok)",
        stopOpacity: "0.26"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--ok)",
        stopOpacity: "0"
    }))), __h("rect", {
        x: "0",
        y: "0",
        width: "240",
        height: "148",
        fill: `url(#${uid}-glow)`
    }), __h("line", {
        x1: "56",
        y1: "126",
        x2: "184",
        y2: "126",
        stroke: "var(--muted)",
        strokeWidth: "0.7",
        opacity: "0.45"
    }), __h("path", {
        d: "M 97 86 Q 120 91 143 86 L 160 119 Q 162 125 154 125 H 86 Q 78 125 80 119 Z",
        fill: `url(#${uid}-liq)`
    }), __h("g", {
        className: "art-rise"
    }, __h("circle", {
        cx: "110",
        cy: "108",
        r: "3",
        fill: "var(--surface)",
        opacity: "0.75"
    }), __h("circle", {
        cx: "128",
        cy: "112",
        r: "2.2",
        fill: "var(--surface)",
        opacity: "0.65"
    }), __h("circle", {
        cx: "122",
        cy: "94",
        r: "2.4",
        fill: "var(--highlight)",
        opacity: "0.72"
    }), __h("circle", {
        cx: "116",
        cy: "72",
        r: "2",
        fill: "var(--highlight)",
        opacity: "0.6"
    })), __h("g", {
        stroke: "var(--muted)",
        strokeWidth: "0.95",
        fill: "none",
        strokeDasharray: "3 3",
        className: "art-dash-flow-fast",
        opacity: "0.62",
        strokeLinecap: "round"
    }, __h("path", {
        d: "M 116 32 Q 112 24 118 16"
    }), __h("path", {
        d: "M 125 30 Q 130 22 124 14"
    })), __h("path", {
        d: "M 108 34 H 132 M 111 34 V 62 L 79 118 Q 76 125 84 125 H 156 Q 164 125 161 118 L 129 62 V 34",
        fill: "none",
        stroke: "var(--text)",
        strokeWidth: "1.6",
        strokeLinejoin: "round",
        strokeLinecap: "round",
        opacity: "0.88"
    }), __h("path", {
        d: "M 114 66 L 89 114",
        stroke: "var(--surface)",
        strokeWidth: "1.8",
        strokeLinecap: "round",
        opacity: "0.4"
    }), __h("circle", {
        cx: "174",
        cy: "48",
        r: "2",
        fill: "var(--accent)",
        className: "art-pulse-soft"
    }), __h(PlateFrame, null));
}
function ChemAtom({ uid }) {
    return __h("g", null, __h("defs", null, __h("radialGradient", {
        id: `${uid}-nuc`,
        cx: "50%",
        cy: "50%",
        r: "50%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--accent)",
        stopOpacity: "0.95"
    }), __h("stop", {
        offset: "45%",
        stopColor: "var(--accent)",
        stopOpacity: "0.32"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--accent)",
        stopOpacity: "0"
    }))), __h("g", {
        fill: "none",
        strokeWidth: "1.3"
    }, __h("ellipse", {
        cx: "120",
        cy: "74",
        rx: "68",
        ry: "23",
        stroke: "var(--highlight)",
        strokeDasharray: "6 4",
        className: "art-dash-flow-fast",
        opacity: "0.85"
    }), __h("ellipse", {
        cx: "120",
        cy: "74",
        rx: "68",
        ry: "23",
        stroke: "var(--accent)",
        strokeDasharray: "6 4",
        className: "art-dash-flow-rev",
        opacity: "0.8",
        transform: "rotate(60 120 74)"
    }), __h("ellipse", {
        cx: "120",
        cy: "74",
        rx: "68",
        ry: "23",
        stroke: "var(--ok)",
        strokeDasharray: "6 4",
        className: "art-dash-flow",
        opacity: "0.8",
        transform: "rotate(-60 120 74)"
    })), __h(OrbitingBody, {
        cx: 120,
        cy: 74,
        rx: 68,
        ry: 23,
        angle: 0,
        duration: 6.5,
        delay: -0.8
    }, __h("circle", {
        cx: "0",
        cy: "0",
        r: "3.4",
        fill: "var(--highlight)"
    })), __h(OrbitingBody, {
        cx: 120,
        cy: 74,
        rx: 68,
        ry: 23,
        angle: 60,
        duration: 8.5,
        delay: -4.0
    }, __h("circle", {
        cx: "0",
        cy: "0",
        r: "3.1",
        fill: "var(--accent)"
    })), __h(OrbitingBody, {
        cx: 120,
        cy: 74,
        rx: 68,
        ry: 23,
        angle: -60,
        duration: 10.5,
        delay: -6.5,
        reverse: true
    }, __h("circle", {
        cx: "0",
        cy: "0",
        r: "3.1",
        fill: "var(--ok)"
    })), __h("circle", {
        cx: "120",
        cy: "74",
        r: "22",
        fill: `url(#${uid}-nuc)`,
        className: "art-pulse-soft"
    }), __h("circle", {
        cx: "117",
        cy: "72",
        r: "4",
        fill: "var(--accent)"
    }), __h("circle", {
        cx: "123",
        cy: "72",
        r: "3.8",
        fill: "var(--highlight)"
    }), __h("circle", {
        cx: "120",
        cy: "77",
        r: "4",
        fill: "var(--accent)",
        opacity: "0.88"
    }), __h("text", {
        x: "176",
        y: "128",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        opacity: "0.72"
    }, "e⁻ · n"), __h(PlateFrame, null));
}
function ChemCrystal({ uid }) {
    return __h("g", null, __h("defs", null, __h("linearGradient", {
        id: `${uid}-c1`,
        x1: "0%",
        y1: "0%",
        x2: "100%",
        y2: "100%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--highlight)",
        stopOpacity: "0.45"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--highlight)",
        stopOpacity: "0.08"
    })), __h("linearGradient", {
        id: `${uid}-c2`,
        x1: "0%",
        y1: "0%",
        x2: "100%",
        y2: "100%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--accent)",
        stopOpacity: "0.38"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--accent)",
        stopOpacity: "0.06"
    }))), __h("g", {
        className: "art-spin-slow",
        style: {
            transformOrigin: '120px 72px'
        }
    }, __h("circle", {
        cx: "120",
        cy: "72",
        r: "56",
        fill: "none",
        stroke: "var(--muted)",
        strokeWidth: "0.55",
        strokeDasharray: "3 5",
        className: "art-dash-flow",
        opacity: "0.42"
    })), __h("g", {
        transform: "translate(86, 84) rotate(-22)",
        className: "art-float"
    }, __h("polygon", {
        points: "0,-34 -12,-14 -12,26 12,26 12,-14",
        fill: `url(#${uid}-c1)`,
        stroke: "var(--highlight)",
        strokeWidth: "1.2",
        strokeLinejoin: "round"
    })), __h("g", {
        transform: "translate(154, 88) rotate(24)",
        className: "art-float"
    }, __h("polygon", {
        points: "0,-30 -11,-12 -11,24 11,24 11,-12",
        fill: `url(#${uid}-c2)`,
        stroke: "var(--accent)",
        strokeWidth: "1.2",
        strokeLinejoin: "round"
    })), __h("g", {
        transform: "translate(120, 74)"
    }, __h("polygon", {
        points: "0,-54 -18,-26 -18,44 18,44 18,-26",
        fill: `url(#${uid}-c1)`,
        stroke: "var(--text)",
        strokeWidth: "1.4",
        strokeLinejoin: "round",
        opacity: "0.9"
    }), __h("polygon", {
        points: "0,-54 18,-26 0,-18",
        fill: "var(--surface)",
        opacity: "0.22"
    }), __h("line", {
        x1: "0",
        y1: "-54",
        x2: "0",
        y2: "44",
        stroke: "var(--text)",
        strokeWidth: "0.8",
        opacity: "0.45"
    })), __h("line", {
        x1: "60",
        y1: "118",
        x2: "180",
        y2: "118",
        stroke: "var(--muted)",
        strokeWidth: "0.75",
        opacity: "0.45"
    }), __h("path", {
        d: "M 152 34 L 154 39 L 159 41 L 154 43 L 152 48 L 150 43 L 145 41 L 150 39 Z",
        fill: "var(--accent)",
        className: "art-pulse-soft"
    }), __h("text", {
        x: "24",
        y: "128",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        opacity: "0.75"
    }, "SiO₂"), __h(PlateFrame, null));
}
function ChemHelix({ uid }) {
    const { d1, d2, rungs } = useMemo(()=>{
        const p1 = [];
        const p2 = [];
        const xStart = 30;
        const xEnd = 210;
        const amp = 26;
        const k = Math.PI * 3 / (xEnd - xStart);
        for(let i = 0; i <= 72; i++){
            const x = xStart + (xEnd - xStart) * i / 72;
            const s = amp * Math.sin((x - xStart) * k);
            p1.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${(74 - s).toFixed(1)}`);
            p2.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${(74 + s).toFixed(1)}`);
        }
        const rList = [];
        for(let i = 0; i <= 12; i++){
            const x = xStart + (xEnd - xStart) * i / 12;
            const s = amp * Math.sin((x - xStart) * k);
            if (Math.abs(s) > 4) {
                rList.push({
                    x,
                    y1: 74 - s,
                    y2: 74 + s,
                    i
                });
            }
        }
        return {
            d1: p1.join(' '),
            d2: p2.join(' '),
            rungs: rList
        };
    }, []);
    return __h("g", null, __h("defs", null, __h("radialGradient", {
        id: `${uid}-g`,
        cx: "50%",
        cy: "50%",
        r: "54%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--highlight)",
        stopOpacity: "0.16"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--accent)",
        stopOpacity: "0"
    }))), __h("rect", {
        x: "0",
        y: "0",
        width: "240",
        height: "148",
        fill: `url(#${uid}-g)`
    }), rungs.map((r)=>__h("line", {
            key: r.i,
            x1: r.x,
            y1: r.y1,
            x2: r.x,
            y2: r.y2,
            stroke: r.i % 2 === 0 ? 'var(--accent)' : 'var(--ok)',
            strokeWidth: "1.25",
            opacity: "0.62",
            className: "art-pulse-soft"
        })), __h("path", {
        d: d1,
        fill: "none",
        stroke: "var(--accent)",
        strokeWidth: "2.1",
        strokeDasharray: "6 3",
        className: "art-dash-flow-fast"
    }), __h("path", {
        d: d2,
        fill: "none",
        stroke: "var(--highlight)",
        strokeWidth: "2.1",
        strokeDasharray: "6 3",
        className: "art-dash-flow-rev"
    }), __h("text", {
        x: "24",
        y: "128",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        opacity: "0.75"
    }, "A–T · G–C"), __h(PlateFrame, null));
}
function ChemDistillation({ uid }) {
    return __h("g", null, __h("defs", null, __h("radialGradient", {
        id: `${uid}-g`,
        cx: "30%",
        cy: "68%",
        r: "45%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--accent)",
        stopOpacity: "0.24"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--accent)",
        stopOpacity: "0"
    }))), __h("rect", {
        x: "0",
        y: "0",
        width: "240",
        height: "148",
        fill: `url(#${uid}-g)`
    }), __h("circle", {
        cx: "64",
        cy: "94",
        r: "24",
        fill: "var(--accent)",
        fillOpacity: "0.16",
        stroke: "var(--text)",
        strokeWidth: "1.4",
        opacity: "0.88"
    }), __h("path", {
        d: "M 44 98 Q 64 90 84 98 A 24 24 0 0 1 44 98 Z",
        fill: "var(--accent)",
        opacity: "0.34"
    }), __h("line", {
        x1: "112",
        y1: "36",
        x2: "158",
        y2: "68",
        stroke: "var(--highlight)",
        strokeWidth: "6",
        strokeLinecap: "round",
        opacity: "0.16"
    }), __h("path", {
        d: "M 64 70 V 46 Q 64 34 78 34 H 104 L 166 78 V 92",
        fill: "none",
        stroke: "var(--text)",
        strokeWidth: "1.4",
        opacity: "0.8"
    }), __h("path", {
        d: "M 64 70 V 46 Q 64 34 78 34 H 104 L 166 78 V 104",
        fill: "none",
        stroke: "var(--highlight)",
        strokeWidth: "1.6",
        strokeDasharray: "5 4",
        className: "art-dash-flow-fast"
    }), __h("path", {
        d: "M 156 92 H 176 L 188 118 Q 188 122 182 122 H 150 Q 144 122 144 118 Z",
        fill: "var(--ok)",
        fillOpacity: "0.22",
        stroke: "var(--text)",
        strokeWidth: "1.4"
    }), __h("circle", {
        cx: "166",
        cy: "108",
        r: "2.2",
        fill: "var(--highlight)",
        className: "art-rise"
    }), __h("circle", {
        cx: "60",
        cy: "104",
        r: "2.2",
        fill: "var(--surface)",
        className: "art-rise"
    }), __h("text", {
        x: "24",
        y: "132",
        fill: "var(--muted)",
        fontSize: "7.5",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        opacity: "0.72"
    }, "T₁ → T₂"), __h(PlateFrame, null));
}
function ChemGraphene({ uid }) {
    const r = 20;
    const dx = r * Math.sqrt(3);
    const dy = r * 1.5;
    const cx0 = 85;
    const cy0 = 59;
    const hexes = [
        [
            cx0,
            cy0
        ],
        [
            cx0 + dx,
            cy0
        ],
        [
            cx0 + 2 * dx,
            cy0
        ],
        [
            cx0 - dx / 2,
            cy0 + dy
        ],
        [
            cx0 + dx / 2,
            cy0 + dy
        ],
        [
            cx0 + 1.5 * dx,
            cy0 + dy
        ]
    ];
    const hexPts = (cx, cy)=>[
            0,
            1,
            2,
            3,
            4,
            5
        ].map((i)=>{
            const a = Math.PI / 3 * i - Math.PI / 6;
            return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
        }).join(' ');
    return __h("g", null, __h("defs", null, __h("radialGradient", {
        id: `${uid}-g`,
        cx: "50%",
        cy: "50%",
        r: "52%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--ok)",
        stopOpacity: "0.22"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--ok)",
        stopOpacity: "0"
    }))), __h("rect", {
        x: "0",
        y: "0",
        width: "240",
        height: "148",
        fill: `url(#${uid}-g)`
    }), __h("g", {
        className: "art-drift-x"
    }, hexes.map(([cx, cy], idx)=>__h("polygon", {
            key: idx,
            points: hexPts(cx, cy),
            fill: idx % 2 === 0 ? 'var(--accent)' : 'var(--highlight)',
            fillOpacity: "0.1",
            stroke: idx % 2 === 0 ? 'var(--accent)' : 'var(--highlight)',
            strokeWidth: "1.25",
            strokeDasharray: idx === 1 || idx === 4 ? '4 3' : undefined,
            className: idx === 1 || idx === 4 ? 'art-dash-flow-fast' : undefined
        })), __h("circle", {
        cx: cx0 + dx,
        cy: cy0,
        r: "3",
        fill: "var(--highlight)",
        className: "art-pulse-soft"
    }), __h("circle", {
        cx: cx0 + dx / 2,
        cy: cy0 + dy,
        r: "3",
        fill: "var(--accent)",
        className: "art-pulse-soft"
    })), __h("text", {
        x: "176",
        y: "128",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        opacity: "0.75"
    }, "sp²"), __h(PlateFrame, null));
}
function ChemPhase({ uid }) {
    return __h("g", null, __h("defs", null, __h("radialGradient", {
        id: `${uid}-tp`,
        cx: "50%",
        cy: "50%",
        r: "50%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--accent)",
        stopOpacity: "0.52"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--accent)",
        stopOpacity: "0"
    }))), __h("line", {
        x1: "38",
        y1: "20",
        x2: "38",
        y2: "122",
        stroke: "var(--muted)",
        strokeWidth: "0.9",
        opacity: "0.6"
    }), __h("line", {
        x1: "38",
        y1: "122",
        x2: "212",
        y2: "122",
        stroke: "var(--muted)",
        strokeWidth: "0.9",
        opacity: "0.6"
    }), __h("text", {
        x: "27",
        y: "27",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic"
    }, "P"), __h("text", {
        x: "206",
        y: "133",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic"
    }, "T"), __h("path", {
        d: "M 38 118 Q 76 106 112 78",
        fill: "none",
        stroke: "var(--muted)",
        strokeWidth: "1.35",
        strokeDasharray: "4 3",
        className: "art-dash-flow"
    }), __h("path", {
        d: "M 112 78 Q 104 42 96 22",
        fill: "none",
        stroke: "var(--highlight)",
        strokeWidth: "1.7",
        strokeDasharray: "5 3",
        className: "art-dash-flow-fast"
    }), __h("path", {
        d: "M 112 78 Q 158 58 196 28",
        fill: "none",
        stroke: "var(--accent)",
        strokeWidth: "1.9"
    }), __h("circle", {
        cx: "112",
        cy: "78",
        r: "14",
        fill: `url(#${uid}-tp)`,
        className: "art-pulse-soft"
    }), __h("circle", {
        cx: "112",
        cy: "78",
        r: "3.4",
        fill: "var(--accent)"
    }), __h("circle", {
        cx: "196",
        cy: "28",
        r: "3",
        fill: "var(--highlight)",
        className: "art-pulse-soft"
    }), __h("text", {
        x: "58",
        y: "64",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic"
    }, "S"), __h("text", {
        x: "138",
        y: "42",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic"
    }, "L"), __h("text", {
        x: "164",
        y: "102",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic"
    }, "G"), __h(PlateFrame, null));
}
function ChemSpectrum({ uid }) {
    const lines = [
        [
            48,
            'var(--highlight)',
            2.4
        ],
        [
            76,
            'var(--ok)',
            1.8
        ],
        [
            108,
            'var(--warn)',
            2.2
        ],
        [
            132,
            'var(--accent)',
            1.6
        ],
        [
            164,
            'var(--danger)',
            2.8
        ],
        [
            188,
            'var(--accent)',
            1.4
        ]
    ];
    return __h("g", null, __h("rect", {
        x: "28",
        y: "44",
        width: "184",
        height: "58",
        rx: "4",
        fill: "var(--bg)",
        fillOpacity: "0.65",
        stroke: "var(--border-strong)",
        strokeWidth: "0.9"
    }), lines.map(([x, color, w], i)=>__h("g", {
            key: x
        }, __h("line", {
            x1: x,
            y1: "48",
            x2: x,
            y2: "98",
            stroke: color,
            strokeWidth: w * 3.5,
            opacity: "0.16",
            className: "art-pulse-soft"
        }), __h("line", {
            x1: x,
            y1: "48",
            x2: x,
            y2: "98",
            stroke: color,
            strokeWidth: w,
            opacity: i % 2 === 0 ? 0.95 : 0.8
        }))), __h("path", {
        d: "M 48 42 Q 106 16 164 42",
        fill: "none",
        stroke: "var(--highlight)",
        strokeWidth: "1",
        strokeDasharray: "4 4",
        className: "art-dash-flow-fast"
    }), __h("text", {
        x: "28",
        y: "124",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        opacity: "0.75"
    }, "E = hν"), __h("text", {
        x: "176",
        y: "124",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        opacity: "0.75"
    }, "Hα · Hβ"), __h(PlateFrame, null));
}
function ChemSnowflake({ uid }) {
    const arms = [
        0,
        60,
        120,
        180,
        240,
        300
    ];
    return __h("g", null, __h("defs", null, __h("radialGradient", {
        id: `${uid}-g`,
        cx: "50%",
        cy: "50%",
        r: "50%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--highlight)",
        stopOpacity: "0.24"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--highlight)",
        stopOpacity: "0"
    }))), __h("rect", {
        x: "0",
        y: "0",
        width: "240",
        height: "148",
        fill: `url(#${uid}-g)`
    }), __h("circle", {
        cx: "120",
        cy: "74",
        r: "56",
        fill: "none",
        stroke: "var(--muted)",
        strokeWidth: "0.55",
        strokeDasharray: "3 5",
        className: "art-dash-flow",
        opacity: "0.4"
    }), __h("g", {
        className: "art-spin-slow",
        style: {
            transformOrigin: '120px 74px'
        }
    }, arms.map((deg)=>__h("g", {
            key: deg,
            transform: `rotate(${deg} 120 74)`,
            stroke: "var(--highlight)",
            strokeLinecap: "round",
            fill: "none"
        }, __h("line", {
            x1: "120",
            y1: "74",
            x2: "120",
            y2: "24",
            strokeWidth: "1.5"
        }), __h("polyline", {
            points: "110,42 120,52 130,42",
            strokeWidth: "1.1",
            opacity: "0.85"
        }), __h("polyline", {
            points: "113,31 120,38 127,31",
            strokeWidth: "0.95",
            opacity: "0.78"
        }))), __h("circle", {
        cx: "120",
        cy: "74",
        r: "10",
        fill: "var(--surface)",
        fillOpacity: "0.35",
        stroke: "var(--accent)",
        strokeWidth: "1.2"
    })), __h("circle", {
        cx: "120",
        cy: "74",
        r: "2.8",
        fill: "var(--accent)",
        className: "art-pulse-soft"
    }), __h("text", {
        x: "176",
        y: "128",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        opacity: "0.75"
    }, "H₂O(s)"), __h(PlateFrame, null));
}
function ChemGasKinetic({ uid }) {
    return __h("g", null, __h("defs", null, __h("radialGradient", {
        id: `${uid}-g`,
        cx: "50%",
        cy: "54%",
        r: "48%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--highlight)",
        stopOpacity: "0.22"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--highlight)",
        stopOpacity: "0"
    }))), __h("rect", {
        x: "0",
        y: "0",
        width: "240",
        height: "148",
        fill: `url(#${uid}-g)`
    }), __h("circle", {
        cx: "120",
        cy: "76",
        r: "46",
        fill: "var(--surface)",
        fillOpacity: "0.16",
        stroke: "var(--text)",
        strokeWidth: "1.3",
        opacity: "0.78"
    }), __h("circle", {
        cx: "120",
        cy: "76",
        r: "49",
        fill: "none",
        stroke: "var(--muted)",
        strokeWidth: "0.6",
        strokeDasharray: "3 5",
        className: "art-dash-flow",
        opacity: "0.45"
    }), __h("g", {
        fill: "none",
        stroke: "var(--accent)",
        strokeWidth: "0.9",
        strokeDasharray: "4 4",
        className: "art-dash-flow-fast",
        opacity: "0.7"
    }, __h("polyline", {
        points: "88,68 118,46 146,84 108,106 88,68"
    }), __h("polyline", {
        points: "148,54 102,78 134,108",
        stroke: "var(--highlight)"
    })), __h("g", {
        className: "art-float"
    }, __h("circle", {
        cx: "88",
        cy: "68",
        r: "3.4",
        fill: "var(--accent)"
    }), __h("circle", {
        cx: "146",
        cy: "84",
        r: "3.2",
        fill: "var(--highlight)"
    })), __h("g", {
        className: "art-drift-x"
    }, __h("circle", {
        cx: "118",
        cy: "46",
        r: "2.8",
        fill: "var(--ok)"
    }), __h("circle", {
        cx: "108",
        cy: "106",
        r: "3",
        fill: "var(--accent)"
    })), __h("text", {
        x: "24",
        y: "128",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        opacity: "0.75"
    }, "PV = nRT"), __h(PlateFrame, null));
}
function ChemEquilibrium({ uid }) {
    return __h("g", null, __h("defs", null, __h("radialGradient", {
        id: `${uid}-g`,
        cx: "50%",
        cy: "50%",
        r: "50%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--ok)",
        stopOpacity: "0.2"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--ok)",
        stopOpacity: "0"
    }))), __h("rect", {
        x: "0",
        y: "0",
        width: "240",
        height: "148",
        fill: `url(#${uid}-g)`
    }), __h("circle", {
        cx: "64",
        cy: "74",
        r: "22",
        fill: "var(--accent)",
        fillOpacity: "0.16",
        stroke: "var(--accent)",
        strokeWidth: "1.6",
        className: "art-pulse-soft"
    }), __h("circle", {
        cx: "176",
        cy: "74",
        r: "22",
        fill: "var(--highlight)",
        fillOpacity: "0.16",
        stroke: "var(--highlight)",
        strokeWidth: "1.6",
        className: "art-pulse-soft"
    }), __h("text", {
        x: "58",
        y: "78",
        fill: "var(--accent)",
        fontSize: "12",
        fontFamily: "Georgia, serif",
        fontStyle: "italic"
    }, "A"), __h("text", {
        x: "170",
        y: "78",
        fill: "var(--highlight)",
        fontSize: "12",
        fontFamily: "Georgia, serif",
        fontStyle: "italic"
    }, "B"), __h("path", {
        d: "M 86 58 Q 120 34 154 58",
        fill: "none",
        stroke: "var(--accent)",
        strokeWidth: "1.6",
        strokeDasharray: "5 3",
        className: "art-dash-flow-fast"
    }), __h("path", {
        d: "M 154 90 Q 120 114 86 90",
        fill: "none",
        stroke: "var(--highlight)",
        strokeWidth: "1.6",
        strokeDasharray: "5 3",
        className: "art-dash-flow-fast"
    }), __h("polygon", {
        points: "154,58 146,56 150,51",
        fill: "var(--accent)"
    }), __h("polygon", {
        points: "86,90 94,92 90,97",
        fill: "var(--highlight)"
    }), __h("circle", {
        cx: "120",
        cy: "74",
        r: "3.2",
        fill: "var(--ok)",
        className: "art-pulse-soft"
    }), __h("text", {
        x: "108",
        y: "128",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        opacity: "0.75"
    }, "K = [B]/[A]"), __h(PlateFrame, null));
}
function ChemWater({ uid }) {
    const half = 104.5 / 2 * (Math.PI / 180);
    const L = 46;
    const ox = 120, oy = 62;
    const h1x = ox - L * Math.sin(half), h1y = oy + L * Math.cos(half);
    const h2x = ox + L * Math.sin(half), h2y = oy + L * Math.cos(half);
    const rArc = 22;
    const ax1 = ox - rArc * Math.sin(half), ay1 = oy + rArc * Math.cos(half);
    const ax2 = ox + rArc * Math.sin(half), ay2 = oy + rArc * Math.cos(half);
    return __h("g", null, __h("defs", null, __h("radialGradient", {
        id: `${uid}-o`,
        cx: "50%",
        cy: "50%",
        r: "50%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--danger)",
        stopOpacity: "0.45"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--danger)",
        stopOpacity: "0"
    }))), __h("ellipse", {
        cx: "105",
        cy: "40",
        rx: "10",
        ry: "15",
        fill: "var(--highlight)",
        opacity: "0.12",
        stroke: "var(--highlight)",
        strokeWidth: "0.7",
        strokeDasharray: "3 3",
        transform: "rotate(-30 105 40)",
        className: "art-pulse-soft"
    }), __h("ellipse", {
        cx: "135",
        cy: "40",
        rx: "10",
        ry: "15",
        fill: "var(--highlight)",
        opacity: "0.12",
        stroke: "var(--highlight)",
        strokeWidth: "0.7",
        strokeDasharray: "3 3",
        transform: "rotate(30 135 40)",
        className: "art-pulse-soft"
    }), __h("line", {
        x1: ox,
        y1: oy,
        x2: h1x,
        y2: h1y,
        stroke: "var(--accent)",
        strokeWidth: "2.4",
        strokeDasharray: "6 3",
        className: "art-dash-flow-fast"
    }), __h("line", {
        x1: ox,
        y1: oy,
        x2: h2x,
        y2: h2y,
        stroke: "var(--accent)",
        strokeWidth: "2.4",
        strokeDasharray: "6 3",
        className: "art-dash-flow-fast"
    }), __h("path", {
        d: `M ${ax1.toFixed(1)} ${ay1.toFixed(1)} A ${rArc} ${rArc} 0 0 0 ${ax2.toFixed(1)} ${ay2.toFixed(1)}`,
        fill: "none",
        stroke: "var(--muted)",
        strokeWidth: "0.9",
        opacity: "0.7"
    }), __h("text", {
        x: "120",
        y: "96",
        textAnchor: "middle",
        fill: "var(--muted)",
        fontSize: "7.5",
        fontFamily: "Georgia, serif"
    }, "104.5°"), __h("circle", {
        cx: ox,
        cy: oy,
        r: "22",
        fill: `url(#${uid}-o)`,
        className: "art-pulse-soft"
    }), __h("circle", {
        cx: ox,
        cy: oy,
        r: "12",
        fill: "var(--surface)",
        stroke: "var(--danger)",
        strokeWidth: "1.6"
    }), __h("text", {
        x: ox,
        y: oy + 3.5,
        textAnchor: "middle",
        fill: "var(--danger)",
        fontSize: "10",
        fontFamily: "Georgia, serif",
        fontWeight: "700"
    }, "O"), __h("g", null, __h("circle", {
        cx: h1x,
        cy: h1y,
        r: "8",
        fill: "var(--surface)",
        stroke: "var(--highlight)",
        strokeWidth: "1.5"
    }), __h("text", {
        x: h1x,
        y: h1y + 3,
        textAnchor: "middle",
        fill: "var(--highlight)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontWeight: "700"
    }, "H"), __h("circle", {
        cx: h2x,
        cy: h2y,
        r: "8",
        fill: "var(--surface)",
        stroke: "var(--highlight)",
        strokeWidth: "1.5"
    }), __h("text", {
        x: h2x,
        y: h2y + 3,
        textAnchor: "middle",
        fill: "var(--highlight)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontWeight: "700"
    }, "H")), __h("text", {
        x: "24",
        y: "128",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        opacity: "0.75"
    }, "H₂O · δ⁻ / δ⁺"), __h(PlateFrame, null));
}
function ChemTitration({ uid }) {
    return __h("g", null, __h("defs", null, __h("radialGradient", {
        id: `${uid}-eq`,
        cx: "50%",
        cy: "50%",
        r: "50%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--ok)",
        stopOpacity: "0.48"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--ok)",
        stopOpacity: "0"
    }))), __h("line", {
        x1: "40",
        y1: "20",
        x2: "40",
        y2: "118",
        stroke: "var(--muted)",
        strokeWidth: "0.9",
        opacity: "0.65"
    }), __h("line", {
        x1: "40",
        y1: "118",
        x2: "210",
        y2: "118",
        stroke: "var(--muted)",
        strokeWidth: "0.9",
        opacity: "0.65"
    }), __h("text", {
        x: "20",
        y: "27",
        fill: "var(--muted)",
        fontSize: "7.5",
        fontFamily: "Georgia, serif",
        fontStyle: "italic"
    }, "pH"), __h("text", {
        x: "202",
        y: "131",
        fill: "var(--muted)",
        fontSize: "7.5",
        fontFamily: "Georgia, serif",
        fontStyle: "italic"
    }, "V"), __h("line", {
        x1: "40",
        y1: "70",
        x2: "124",
        y2: "70",
        stroke: "var(--ok)",
        strokeWidth: "0.75",
        strokeDasharray: "3 3",
        opacity: "0.6"
    }), __h("line", {
        x1: "124",
        y1: "70",
        x2: "124",
        y2: "118",
        stroke: "var(--ok)",
        strokeWidth: "0.75",
        strokeDasharray: "3 3",
        opacity: "0.6"
    }), __h("text", {
        x: "27",
        y: "73",
        fill: "var(--ok)",
        fontSize: "7.5",
        fontFamily: "Georgia, serif"
    }, "7"), __h("path", {
        d: "M 46 106 C 92 104, 114 102, 124 70 C 134 38, 156 36, 204 34",
        fill: "none",
        stroke: "var(--accent)",
        strokeWidth: "2.1",
        strokeLinecap: "round"
    }), __h("path", {
        d: "M 46 106 C 92 104, 114 102, 124 70 C 134 38, 156 36, 204 34",
        fill: "none",
        stroke: "var(--highlight)",
        strokeWidth: "1.2",
        strokeDasharray: "6 4",
        className: "art-dash-flow-fast"
    }), __h("circle", {
        cx: "124",
        cy: "70",
        r: "14",
        fill: `url(#${uid}-eq)`,
        className: "art-pulse-soft"
    }), __h("circle", {
        cx: "124",
        cy: "70",
        r: "3.4",
        fill: "var(--ok)"
    }), __h(PlateFrame, null));
}
function ChemCovalent({ uid }) {
    return __h("g", null, __h("defs", null, __h("radialGradient", {
        id: `${uid}-s1`,
        cx: "50%",
        cy: "50%",
        r: "50%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--accent)",
        stopOpacity: "0.26"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--accent)",
        stopOpacity: "0"
    })), __h("radialGradient", {
        id: `${uid}-s2`,
        cx: "50%",
        cy: "50%",
        r: "50%"
    }, __h("stop", {
        offset: "0%",
        stopColor: "var(--highlight)",
        stopOpacity: "0.26"
    }), __h("stop", {
        offset: "100%",
        stopColor: "var(--highlight)",
        stopOpacity: "0"
    }))), __h("circle", {
        cx: "96",
        cy: "74",
        r: "44",
        fill: `url(#${uid}-s1)`,
        stroke: "var(--accent)",
        strokeWidth: "1.35",
        strokeDasharray: "6 4",
        className: "art-dash-flow",
        opacity: "0.85"
    }), __h("circle", {
        cx: "144",
        cy: "74",
        r: "44",
        fill: `url(#${uid}-s2)`,
        stroke: "var(--highlight)",
        strokeWidth: "1.35",
        strokeDasharray: "6 4",
        className: "art-dash-flow-rev",
        opacity: "0.85"
    }), __h("circle", {
        cx: "88",
        cy: "74",
        r: "5",
        fill: "var(--accent)"
    }), __h("text", {
        x: "88",
        y: "77",
        textAnchor: "middle",
        fill: "var(--accent-ink)",
        fontSize: "6.5",
        fontFamily: "Georgia, serif",
        fontWeight: "700"
    }, "+"), __h("circle", {
        cx: "152",
        cy: "74",
        r: "5",
        fill: "var(--highlight)"
    }), __h("text", {
        x: "152",
        y: "77",
        textAnchor: "middle",
        fill: "var(--accent-ink)",
        fontSize: "6.5",
        fontFamily: "Georgia, serif",
        fontWeight: "700"
    }, "+"), __h("g", {
        className: "art-rise"
    }, __h("circle", {
        cx: "120",
        cy: "60",
        r: "3.4",
        fill: "var(--ok)"
    }), __h("circle", {
        cx: "120",
        cy: "88",
        r: "3.4",
        fill: "var(--ok)"
    })), __h("text", {
        x: "24",
        y: "128",
        fill: "var(--muted)",
        fontSize: "8",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        opacity: "0.75"
    }, "H : H · σ"), __h(PlateFrame, null));
}
function ChemCatalysis({ uid }) {
    return __h("g", null, __h("line", {
        x1: "36",
        y1: "22",
        x2: "36",
        y2: "118",
        stroke: "var(--muted)",
        strokeWidth: "0.9",
        opacity: "0.65"
    }), __h("line", {
        x1: "36",
        y1: "118",
        x2: "212",
        y2: "118",
        stroke: "var(--muted)",
        strokeWidth: "0.9",
        opacity: "0.65"
    }), __h("text", {
        x: "20",
        y: "29",
        fill: "var(--muted)",
        fontSize: "7.5",
        fontFamily: "Georgia, serif",
        fontStyle: "italic"
    }, "E"), __h("line", {
        x1: "42",
        y1: "84",
        x2: "72",
        y2: "84",
        stroke: "var(--text)",
        strokeWidth: "1.3",
        opacity: "0.75"
    }), __h("line", {
        x1: "168",
        y1: "100",
        x2: "200",
        y2: "100",
        stroke: "var(--text)",
        strokeWidth: "1.3",
        opacity: "0.75"
    }), __h("path", {
        d: "M 68 84 C 92 84, 98 22, 120 22 C 142 22, 148 100, 172 100",
        fill: "none",
        stroke: "var(--muted)",
        strokeWidth: "1.4",
        strokeDasharray: "4 4",
        className: "art-dash-flow",
        opacity: "0.75"
    }), __h("path", {
        d: "M 68 84 C 92 84, 98 52, 120 52 C 142 52, 148 100, 172 100",
        fill: "none",
        stroke: "var(--ok)",
        strokeWidth: "2.1",
        strokeLinecap: "round"
    }), __h("path", {
        d: "M 68 84 C 92 84, 98 52, 120 52 C 142 52, 148 100, 172 100",
        fill: "none",
        stroke: "var(--highlight)",
        strokeWidth: "1.15",
        strokeDasharray: "6 4",
        className: "art-dash-flow-fast"
    }), __h("line", {
        x1: "120",
        y1: "22",
        x2: "120",
        y2: "52",
        stroke: "var(--accent)",
        strokeWidth: "1.1",
        strokeDasharray: "2 2",
        className: "art-pulse-soft"
    }), __h("text", {
        x: "125",
        y: "40",
        fill: "var(--accent)",
        fontSize: "7.5",
        fontFamily: "Georgia, serif",
        fontStyle: "italic"
    }, "ΔEₐ"), __h("circle", {
        cx: "120",
        cy: "52",
        r: "2.8",
        fill: "var(--ok)",
        className: "art-pulse-soft"
    }), __h("text", {
        x: "46",
        y: "79",
        fill: "var(--muted)",
        fontSize: "7.5",
        fontFamily: "Georgia, serif",
        fontStyle: "italic"
    }, "R"), __h("text", {
        x: "182",
        y: "95",
        fill: "var(--muted)",
        fontSize: "7.5",
        fontFamily: "Georgia, serif",
        fontStyle: "italic"
    }, "P"), __h(PlateFrame, null));
}
const CHEMISTRY_PLATES = [
    {
        id: 'chem_benzene',
        subject: 'chemistry',
        title: loc('Ароматическое кольцо', 'Ароматичне кільце', 'Benzene ring'),
        render: (uid)=>__h(ChemBenzene, {
                uid: uid
            })
    },
    {
        id: 'chem_flask',
        subject: 'chemistry',
        title: loc('Лабораторная колба', 'Лабораторна колба', 'Reaction flask'),
        render: (uid)=>__h(ChemFlask, {
                uid: uid
            })
    },
    {
        id: 'chem_atom',
        subject: 'chemistry',
        title: loc('Модель атома', 'Модель атома', 'Atomic model'),
        render: (uid)=>__h(ChemAtom, {
                uid: uid
            })
    },
    {
        id: 'chem_crystal',
        subject: 'chemistry',
        title: loc('Кристалл кварца', 'Кристал кварцу', 'Quartz crystal'),
        render: (uid)=>__h(ChemCrystal, {
                uid: uid
            })
    },
    {
        id: 'chem_helix',
        subject: 'chemistry',
        title: loc('Спираль ДНК', 'Спіраль ДНК', 'DNA helix'),
        render: (uid)=>__h(ChemHelix, {
                uid: uid
            })
    },
    {
        id: 'chem_distill',
        subject: 'chemistry',
        title: loc('Перегонка', 'Перегонка', 'Distillation'),
        render: (uid)=>__h(ChemDistillation, {
                uid: uid
            })
    },
    {
        id: 'chem_graphene',
        subject: 'chemistry',
        title: loc('Решётка графена', 'Ґратка графену', 'Graphene lattice'),
        render: (uid)=>__h(ChemGraphene, {
                uid: uid
            })
    },
    {
        id: 'chem_phase',
        subject: 'chemistry',
        title: loc('Тройная точка', 'Потрійна точка', 'Triple point'),
        render: (uid)=>__h(ChemPhase, {
                uid: uid
            })
    },
    {
        id: 'chem_spectrum',
        subject: 'chemistry',
        title: loc('Спектр излучения', 'Спектр випромінювання', 'Emission spectrum'),
        render: (uid)=>__h(ChemSpectrum, {
                uid: uid
            })
    },
    {
        id: 'chem_snowflake',
        subject: 'chemistry',
        title: loc('Кристалл льда', 'Кристал льоду', 'Ice crystal'),
        render: (uid)=>__h(ChemSnowflake, {
                uid: uid
            })
    },
    {
        id: 'chem_gas',
        subject: 'chemistry',
        title: loc('Кинетика газов', 'Кінетика газів', 'Gas kinetics'),
        render: (uid)=>__h(ChemGasKinetic, {
                uid: uid
            })
    },
    {
        id: 'chem_equilibrium',
        subject: 'chemistry',
        title: loc('Химическое равновесие', 'Хімічна рівновага', 'Chemical equilibrium'),
        render: (uid)=>__h(ChemEquilibrium, {
                uid: uid
            })
    },
    {
        id: 'chem_water',
        subject: 'chemistry',
        title: loc('Молекула воды', 'Молекула води', 'Water molecule'),
        render: (uid)=>__h(ChemWater, {
                uid: uid
            })
    },
    {
        id: 'chem_titration',
        subject: 'chemistry',
        title: loc('Кривая титрования', 'Крива титрування', 'Titration curve'),
        render: (uid)=>__h(ChemTitration, {
                uid: uid
            })
    },
    {
        id: 'chem_covalent',
        subject: 'chemistry',
        title: loc('Ковалентная связь', 'Ковалентний зв’язок', 'Covalent bond'),
        render: (uid)=>__h(ChemCovalent, {
                uid: uid
            })
    },
    {
        id: 'chem_catalysis',
        subject: 'chemistry',
        title: loc('Энергия активации', 'Енергія активації', 'Activation energy'),
        render: (uid)=>__h(ChemCatalysis, {
                uid: uid
            })
    }
];

  const PLATES_BY_SUBJECT = {
    mathematics: MATH_PLATES,
    physics: PHYSICS_PLATES,
    chemistry: CHEMISTRY_PLATES,
  };

  const ALL_ROTATION = (() => {
    const maxLen = Math.max(MATH_PLATES.length, PHYSICS_PLATES.length, CHEMISTRY_PLATES.length);
    const list = [];
    for (let i = 0; i < maxLen; i += 1) {
      if (MATH_PLATES[i]) list.push(MATH_PLATES[i]);
      if (PHYSICS_PLATES[i]) list.push(PHYSICS_PLATES[i]);
      if (CHEMISTRY_PLATES[i]) list.push(CHEMISTRY_PLATES[i]);
    }
    return list;
  })();

  let uidCounter = 0;
  function nextUid(prefix) {
    uidCounter += 1;
    return (prefix || 'lp') + uidCounter;
  }

  function pickLocalized(text, lang) {
    if (!text) return '';
    return text[lang] || text.ru || text.en || '';
  }

  function createPlateSvg(plate, uid) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 240 148');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-hidden', 'true');
    svg.addEventListener('animationend', () => {}, false);
    const node = plate.render(uid || nextUid('lp'));
    svg.appendChild(node);
    return svg;
  }

  window.LumenArtPlates = {
    MATH_PLATES,
    PHYSICS_PLATES,
    CHEMISTRY_PLATES,
    PLATES_BY_SUBJECT,
    ALL_ROTATION,
    nextUid,
    pickLocalized,
    createPlateSvg,
    PlateFrame,
    OrbitingBody,
  };
})();
