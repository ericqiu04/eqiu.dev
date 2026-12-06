// Portrait drawn in code. Each [data-draw] part is traced by the swarm's
// media agent on load, in document order.

const SKIN = "#e9b796";
const SKIN_MID = "#dfa988";
const SKIN_SIDE = "#d7a180";
const SKIN_SHADE = "#c98f70";
const HAIR = "#121318";
const HAIR_LIGHT = "#2c2f3a";
const SHIRT = "#16171c";
const SHIRT_LIGHT = "#25272f";
const SHADES = "#0a0b10";

export default function Portrait({ className }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 344 344"
            role="img"
            aria-label="Illustration of Eric Qiu with messy dark hair, sunglasses and a black T-shirt"
            className={className}
        >
            <rect width="344" height="344" fill="#27474f" />
            <circle cx="172" cy="158" r="122" fill="#3f6f7a" />

            <path
                data-draw="shirt"
                d="M26 344 C28 304 52 284 100 270 L148 252 Q172 280 196 252 L244 270 C292 284 316 304 318 344 Z"
                fill={SHIRT}
            />
            <path
                data-draw="seams"
                d="M82 279 C76 300 76 324 78 344 M262 279 C268 300 268 324 266 344"
                fill="none"
                stroke={SHIRT_LIGHT}
                strokeWidth="2.5"
                strokeLinecap="round"
            />
            <path data-draw="neck" d="M147 204 L146 252 Q172 280 198 252 L197 204 Z" fill={SKIN_MID} />
            <path data-draw="neck-shade" d="M147 226 Q172 254 197 226 L197 240 Q172 266 147 240 Z" fill={SKIN_SHADE} />
            <path
                data-draw="collar"
                d="M144 251 Q172 283 200 251"
                fill="none"
                stroke="#2a2c35"
                strokeWidth="5"
                strokeLinecap="round"
            />

            <g transform="translate(0 6) rotate(-6 172 170)">
                {/* hair behind the head, so the hair in front always has something to sit on */}
                <path
                    data-draw="hair-back"
                    d="M118 170 C102 142 102 102 122 80 C136 62 156 54 174 56 C196 56 216 66 228 86 C242 108 240 144 226 170 L220 150 L124 150 Z"
                    fill={HAIR}
                />
                <path
                    data-draw="ears"
                    d="M123 147 C113 147 112 172 123 174 C129 172 129 149 123 147 Z M221 147 C231 147 232 172 221 174 C215 172 215 149 221 147 Z"
                    fill={SKIN_MID}
                />
                <path
                    data-draw="face"
                    d="M124 150 C122 118 138 98 172 98 C206 98 222 118 220 150 C220 180 214 202 198 216 C188 225 180 229 172 229 C164 229 156 225 146 216 C130 202 124 180 124 150 Z"
                    fill={SKIN}
                />
                <path data-draw="face-side" d="M124 150 C124 180 130 202 146 216 C140 199 135 178 134 152 Z" fill={SKIN_SIDE} />
                <path
                    data-draw="hair"
                    d="M121 152 C112 140 106 126 108 112 Q100 104 104 96 C104 80 116 68 130 64 Q132 54 142 54 C150 48 162 48 170 52 Q176 42 188 46 C200 46 212 54 220 64 Q230 62 232 72 C240 84 242 100 238 112 Q244 118 238 126 C236 136 230 146 223 152 L221 136 Q216 126 208 124 Q210 134 204 142 Q200 128 190 122 Q192 134 184 144 Q180 128 168 122 Q170 134 160 146 Q156 130 146 124 Q148 134 138 144 Q134 132 127 128 Q126 140 121 152 Z"
                    fill={HAIR}
                />
                <path
                    data-draw="strands"
                    d="M150 70 C142 84 140 100 144 116 M178 62 C176 80 180 98 188 114 M206 72 C214 86 216 100 212 114 M124 98 C122 108 124 116 128 122"
                    fill="none"
                    stroke={HAIR_LIGHT}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                />
                <g data-part="shades">
                    <path
                        data-draw="arms"
                        d="M124 147 L116 151 M220 147 L228 151"
                        fill="none"
                        stroke={SHADES}
                        strokeWidth="3.5"
                        strokeLinecap="round"
                    />
                    <path
                        data-draw="shades"
                        d="M124 144 L167 144 Q171 144 172 147 Q173 144 177 144 L220 144 L220 157 Q219 168 208 168 L188 168 Q179 168 177 159 L175 151 Q172 148 169 151 L167 159 Q165 168 156 168 L136 168 Q125 168 124 157 Z"
                        fill={SHADES}
                    />
                    <path
                        data-draw="glint"
                        d="M131 148 L146 148 L141 160 L129 160 Z M184 148 L199 148 L194 160 L182 160 Z"
                        fill="#ffffff"
                        fillOpacity="0.16"
                    />
                </g>
                <path
                    data-draw="nose"
                    d="M172 171 C171 181 167 187 170 191 Q174 193 178 191"
                    fill="none"
                    stroke="#c18a6c"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
                <path
                    data-draw="mouth"
                    d="M157 207 C165 212 180 212 190 204"
                    fill="none"
                    stroke="#9c5a4b"
                    strokeWidth="3"
                    strokeLinecap="round"
                />
            </g>
        </svg>
    );
}
