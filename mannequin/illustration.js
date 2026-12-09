// SVG geometry from the original MLA ATELIER fitting room.
const FITTING_SKETCHES = {
  tee: {label: 'Футболка', color: '#db7a9a'},
  sweater: {label: 'Свитер', color: '#73795f'},
  hoodie: {label: 'Худи', color: '#526681'},
  tank: {label: 'Майка', color: '#824c60'},
  shirt: {label: 'Рубашка', color: '#809eb7'}
};

// The two original components only render SVG. No React runtime is required.
function svgElement(tag, properties) {
  if (typeof tag === 'function' && tag !== DocumentFragment) return tag(properties);
  const node = tag === DocumentFragment ? document.createDocumentFragment() : document.createElementNS('http://www.w3.org/2000/svg', tag);
  const {children, ...attributes} = properties;
  for (const [name, value] of Object.entries(attributes)) {
    if (value === undefined || value === null) continue;
    const attribute = name === 'className' ? 'class' : name === 'viewBox' ? name : name.replace(/[A-Z]/g, c => '-' + c.toLowerCase());
    node.setAttribute(attribute, value);
  }
  for (const child of [children].flat(Infinity)) {
    if (child instanceof Node || typeof child === 'number' || typeof child === 'string') node.append(child);
  }
  return node;
}

const sizing = {
  S: [4, -8],
  M: [0, 0],
  L: [-5, 9],
  XL: [-10, 17]
};
function MannequinSketch({
  sketch,
  config,
  back,
  shading
}) {
  var _config$size;
  const [width, length] = sizing[(_config$size = config.size) !== null && _config$size !== void 0 ? _config$size : 'M'];
  const {
    color
  } = FITTING_SKETCHES[sketch];
  const sleeveless = sketch === 'tank';
  const left = (sleeveless ? 161 : 145) + width;
  const right = 420 - left;
  const hem = (sleeveless ? 291 : sketch === 'hoodie' ? 323 : 317) + length;
  const cuff = 105 + width;
  const rightCuff = 420 - cuff;
  const insideCuff = 126 - Math.min(width, 0) * 0.4;
  const collar = sketch === 'shirt' ? 152 : back ? 142 : sleeveless ? 200 : 169;
  const lowerEdge = sketch === 'shirt' ? 15 : 7;
  const torso = sleeveless ? `M184 132 L163 141 C169 166 171 186 ${left} 207 Q${left + 9} 252 ${left} ${hem} Q210 ${hem + lowerEdge} ${right} ${hem}
       Q${right - 9} 252 ${right} 207 C249 186 251 166 257 141 L236 132 Q210 ${collar} 184 132Z` : `M184 132 Q157 137 140 151 Q145 171 ${left - 3} 211
       Q${left + 8} 253 ${left} ${hem} Q210 ${hem + lowerEdge} ${right} ${hem}
       Q${right - 8} 253 ${right + 3} 211 Q275 171 280 151 Q263 137 236 132 Q210 ${collar} 184 132Z`;
  const sleeve = `M149 147 Q128 151 120 185 L${cuff - 8} 298 Q${cuff + 2} 309 ${insideCuff} 308
    Q138 271 148 248 L162 202 L157 150Z`;
  return svgElement("g", {
    children: [!sleeveless && sketch === 'hoodie' && !back && svgElement("path", {
      d: "M183 144Q173 136 179 120Q185 112 192 115L193 131Q210 144 227 131L228 115Q235 112 241 120Q247 136 237 144Z",
      fill: color,
      stroke: "#2f4158"
    }), !sleeveless && [undefined, 'translate(420) scale(-1 1)'].map((transform, index) => svgElement("g", {
      transform: transform,
      children: [svgElement("path", {
        d: sleeve,
        fill: color,
        stroke: "#38463a",
        strokeOpacity: ".44"
      }), svgElement("path", {
        d: sleeve,
        fill: shading
      })]
    }, index)), svgElement("path", {
      d: torso,
      fill: color,
      stroke: "#38463a",
      strokeOpacity: ".44"
    }), svgElement("path", {
      d: torso,
      fill: shading
    }), svgElement("g", {
      fill: "none",
      stroke: "#1b2b26",
      strokeOpacity: ".33",
      strokeWidth: "1.15",
      children: [svgElement("path", {
        d: `M${left + 3} ${hem - 8} Q210 ${hem - 8 + lowerEdge} ${right - 3} ${hem - 8}`
      }), sleeveless && svgElement(DocumentFragment, {
        children: svgElement("path", {
          d: "M185 138Q210 199 235 138M167 146Q175 182 164 203M253 146Q245 182 256 203"
        })
      }), !sleeveless && svgElement(DocumentFragment, {
        children: svgElement("path", {
          d: `M137 153 Q145 167 ${left - 3} 210 M283 153 Q275 167 ${right + 3} 210
          M${cuff - 7} 290 Q${cuff + 4} 301 ${insideCuff + 3} 299
          M${rightCuff + 7} 290 Q${rightCuff - 4} 301 ${417 - insideCuff} 299`
        })
      }), sketch === 'sweater' && svgElement("path", {
        d: `M184 136Q210 ${back ? 151 : 175} 236 136
        M${left + 4} ${hem - 15} Q210 ${hem - 7} ${right - 4} ${hem - 15}`
      })]
    }), sketch === 'hoodie' && (back ? svgElement("path", {
      d: "M180 133Q210 120 240 133Q245 174 211 192Q175 177 180 133Z",
      fill: color,
      stroke: "#314155",
      strokeWidth: "1.5"
    }) : svgElement(DocumentFragment, {
      children: [svgElement("path", {
        d: `M184 ${hem - 58} H236 Q235 ${hem - 43} 251 ${hem - 33}
          L249 ${hem - 21} H171L169 ${hem - 33}Q185 ${hem - 43} 184 ${hem - 58}Z`,
        fill: "#324860",
        fillOpacity: ".25",
        stroke: "#2e4358",
        strokeOpacity: ".5"
      }), svgElement("path", {
        d: "M189 147Q186 170 188 204M231 147Q234 170 232 199",
        fill: "none",
        stroke: "#d3d9d4",
        strokeWidth: "1.55",
        strokeLinecap: "round"
      })]
    })), sketch === 'shirt' && (back ? svgElement("path", {
      d: "M174 143Q210 157 246 143M160 163Q210 180 260 163",
      fill: "none",
      stroke: "#435e73",
      strokeOpacity: ".48"
    }) : svgElement(DocumentFragment, {
      children: [svgElement("path", {
        d: "M184 132L209 151L190 169L177 143ZM236 132L211 151L230 169L243 143Z",
        fill: "#9ab2c6",
        stroke: "#48647b",
        strokeOpacity: ".6"
      }), svgElement("path", {
        d: `M207 153L207 ${hem + 2}M213 153L213 ${hem + 2}M230 183H252V204Q241 211 230 204Z`,
        fill: "none",
        stroke: "#425e74",
        strokeOpacity: ".65"
      }), [166, 189, 212, 235, 258, 281, 304].filter(y => y < hem).map(y => svgElement("circle", {
        cx: "210",
        cy: y,
        r: "1.35",
        fill: "#e1e4dc"
      }, y))]
    }))]
  });
}

const sizeAdjustment = {
  S: [4, -8],
  M: [0, 0],
  L: [-5, 9],
  XL: [-10, 17]
};
function Mannequin({
  config,
  dressed = true,
  back = false,
  mini = false,
  sketch = 'tee'
}) {
  var _sizeAdjustment, _config$size;
  const id = 'MLA',
    curve = config.body === 'curved',
    over = config.cut === 'oversize',
    crop = config.cut === 'cropped',
    elbow = config.cut === 'elbow',
    dark = ['#282b29', '#743b47'].includes(config.color);
  const [widthOffset, lengthOffset] = (_sizeAdjustment = sizeAdjustment[(_config$size = config.size) !== null && _config$size !== void 0 ? _config$size : 'M']) !== null && _sizeAdjustment !== void 0 ? _sizeAdjustment : sizeAdjustment.M;
  const left = (over ? 137 : elbow ? 143 : 151) + widthOffset,
    right = 420 - left,
    hem = (crop ? 257 : over ? 338 : elbow ? 318 : 310) + lengthOffset;
  const tapered = config.silhouette === 'tapered' || config.silhouette === undefined && curve && !over;
  const taperShift = left - 151;
  const elbowWaist = (tapered ? config.silhouette === 'tapered' ? 162 : 157 : 149) + widthOffset;
  const leftSide = tapered ? `Q ${crop ? 161 + taperShift : 167 + taperShift} ${crop ? 229 : 244} ${154 + taperShift} ${Math.min(crop ? 247 : 272, hem - 5)}` : `L ${left} ${Math.min(263, hem - 10)}`;
  const rightSide = tapered ? `Q ${crop ? 259 - taperShift : 253 - taperShift} ${crop ? 229 : 244} ${269 - taperShift} 210` : `L ${right} 210`;
  const shirt = elbow ? `M184 132 Q163 139 140 148 Q128 154 122 179 L106 241 Q119 248 139 252 Q145 233 151 211 Q${elbowWaist} 258 ${left} ${hem} Q210 ${hem + 10} ${right} ${hem} Q${420 - elbowWaist} 258 269 211 Q275 233 281 252 Q301 248 314 241 L298 179 Q292 154 280 148 Q257 139 236 132 Q210 ${back ? 148 : 168} 184 132Z` : `M 184 132 Q 173 136 ${over ? 145 : 155} 144 L ${over ? 114 : 127} ${over ? 157 : 153} L ${over ? 82 : 105} ${over ? 236 : 210} L ${over ? 126 : 144} ${over ? 255 : 229} L ${left} 210 ${leftSide} L ${left} ${hem} Q 210 ${hem + 12} ${right} ${hem} L ${right} ${Math.min(263, hem - 10)} ${rightSide} L ${over ? 294 : 276} ${over ? 255 : 229} L ${over ? 338 : 315} ${over ? 236 : 210} L ${over ? 306 : 293} ${over ? 157 : 153} Q 247 136 236 132 Q 210 ${back ? 148 : 169} 184 132 Z`;
  const garmentLabel = !dressed ? 'Манекен без одежды' : sketch === 'tee' ? 'Манекен в футболке' : `Манекен · ${FITTING_SKETCHES[sketch].label}`;
  return svgElement("svg", {
    viewBox: "0 0 420 610",
    role: "img",
    "aria-label": `${garmentLabel}, ${back ? 'вид сзади' : 'вид спереди'}`,
    className: mini ? 'mannequin-svg mini' : 'mannequin-svg',
    children: [svgElement("defs", {
      children: [svgElement("linearGradient", {
        id: 'body' + id,
        x1: "0",
        x2: "1",
        children: [svgElement("stop", {
          stopColor: "#a5a599"
        }), svgElement("stop", {
          offset: ".32",
          stopColor: "#e8e6db"
        }), svgElement("stop", {
          offset: ".62",
          stopColor: "#d4d3c6"
        }), svgElement("stop", {
          offset: "1",
          stopColor: "#91988b"
        })]
      }), svgElement("linearGradient", {
        id: 'cloth' + id,
        x1: "0",
        x2: "1",
        children: [svgElement("stop", {
          stopColor: "#000",
          stopOpacity: ".15"
        }), svgElement("stop", {
          offset: ".25",
          stopColor: "#fff",
          stopOpacity: ".12"
        }), svgElement("stop", {
          offset: ".6",
          stopColor: "#fff",
          stopOpacity: ".03"
        }), svgElement("stop", {
          offset: "1",
          stopColor: "#000",
          stopOpacity: ".24"
        })]
      }), svgElement("radialGradient", {
        id: 'floor' + id,
        children: [svgElement("stop", {
          stopColor: "#3c4537",
          stopOpacity: ".21"
        }), svgElement("stop", {
          offset: "1",
          stopColor: "#3c4537",
          stopOpacity: "0"
        })]
      }), svgElement("clipPath", {
        id: 'shirtClip' + id,
        children: svgElement("path", {
          d: shirt
        })
      })]
    }), svgElement("ellipse", {
      cx: "210",
      cy: "578",
      rx: "135",
      ry: "18",
      fill: 'url(#floor' + id + ')'
    }), svgElement("ellipse", {
      cx: "210",
      cy: "570",
      rx: "80",
      ry: "8",
      fill: "#c9cbbf"
    }), svgElement("path", {
      d: "M130 570V576Q210 592 290 576V570",
      fill: "#b4b9a8"
    }), svgElement("g", {
      fill: 'url(#body' + id + ')',
      stroke: "#a7ac9b",
      strokeWidth: ".7",
      children: [svgElement("path", {
        d: "M180 282 Q169 325 176 370 L181 451 174 538 Q172 550 184 554 L199 554 204 458 211 354 216 458 221 554 238 554 Q249 550 246 539 L239 451 246 370 Q253 327 238 282Z"
      }), svgElement("path", {
        d: "M176 538Q169 549 162 556Q156 565 168 568L192 568Q205 564 200 551L198 540ZM221 540L221 553Q215 563 227 568L251 568Q264 565 257 556L242 539Z"
      }), svgElement("path", {
        d: "M157 145Q136 148 131 180L118 239 105 291Q101 302 108 306Q116 308 121 295L144 248 160 204Z"
      }), svgElement("path", {
        d: "M263 145Q284 148 289 180L302 239 315 291Q319 302 312 306Q304 308 299 295L276 248 260 204Z"
      }), svgElement("path", {
        d: curve ? 'M184 130L158 144Q144 172 158 211Q174 242 163 271L170 307Q210 326 250 307L257 271Q246 242 262 211Q276 172 262 144L236 130Z' : 'M184 130L158 144Q146 170 158 210L164 272 171 307Q210 324 249 307L256 272 262 210Q274 170 262 144L236 130Z'
      }), svgElement("path", {
        d: "M194 101L192 129Q181 133 179 139Q210 160 241 139Q239 133 228 129L226 101Z"
      }), svgElement("path", {
        d: "M185 70Q183 42 210 41Q237 42 235 70L232 93Q227 113 210 117Q193 113 188 93Z"
      })]
    }), !back && svgElement("path", {
      d: "M211 61L208 84 214 86M200 96Q210 100 219 96",
      fill: "none",
      stroke: "#b7bbac",
      strokeWidth: "1.2",
      opacity: ".65"
    }), svgElement("path", {
      d: "M210 119V131M172 321Q210 333 248 321M177 454L199 454M221 454L242 454",
      fill: "none",
      stroke: "#a5ad9a",
      strokeWidth: "1",
      opacity: ".55"
    }), dressed && sketch !== 'tee' && svgElement(MannequinSketch, {
      sketch: sketch,
      config: config,
      back: back,
      shading: 'url(#cloth' + id + ')'
    }), dressed && sketch === 'tee' && svgElement("g", {
      children: [svgElement("path", {
        d: shirt,
        fill: config.color,
        stroke: dark ? '#1e231f' : '#9d9f8b',
        strokeWidth: "1"
      }), svgElement("path", {
        d: shirt,
        fill: 'url(#cloth' + id + ')'
      }), svgElement("g", {
        clipPath: 'url(#shirtClip' + id + ')',
        fill: "none",
        stroke: dark ? '#ffffff' : '#3e4939',
        strokeWidth: "1",
        opacity: dark ? .12 : .14,
        children: [svgElement("path", {
          d: `M${left + 6} 216Q${left + 15} 253 ${left + 7} ${hem - 5}M${right - 6} 216Q${right - 18} 253 ${right - 7} ${hem - 5}M${left - 10} 164L${left + 4} 209M${right + 10} 164L${right - 4} 209M${left} ${hem - 8}Q210 ${hem + 4} ${right} ${hem - 8}`
        }), svgElement("path", {
          d: over ? 'M88 227L128 245M292 245L332 227' : elbow ? 'M109 235Q121 242 141 245M279 245Q299 242 311 235' : 'M109 202L145 219M275 219L311 202'
        }), svgElement("path", {
          d: `M181 131Q210 ${back ? 157 : 181} 239 131M184 136Q210 ${back ? 153 : 172} 236 136`
        }), svgElement("path", {
          d: `M${left + 13} ${hem - 32}Q${left + 22} ${hem - 45} ${left + 25} ${hem - 18}M${right - 25} ${hem - 31}Q${right - 18} ${hem - 55} ${right - 12} ${hem - 45}`
        })]
      }), config.print === 'mla' && !back && svgElement("g", {
        fill: dark ? '#eee7d8' : '#434b3d',
        textAnchor: "middle",
        children: [svgElement("text", {
          x: "210",
          y: crop ? 205 : 217,
          fontFamily: "Georgia,serif",
          fontSize: "26",
          letterSpacing: "5",
          children: "MLA"
        }), svgElement("text", {
          x: "210",
          y: crop ? 216 : 228,
          fontFamily: "Arial,sans-serif",
          fontSize: "5.8",
          letterSpacing: "3",
          children: "ATELIER"
        })]
      }), back && svgElement("path", {
        d: "M204 149H216V156H204Z",
        fill: dark ? '#b9b5a9' : '#adb09f',
        opacity: ".45"
      })]
    })]
  });
}
