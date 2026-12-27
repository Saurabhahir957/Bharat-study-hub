import { useState } from 'react'

export default function Ovule() {
  const [after, toggle] = useState(false)
  return (
    <figure className="mh-interact">
      <svg
        role="img"
        aria-label="Longitudinal section of an inverted flowering plant ovule. The opening lies beside the stalk. Three antipodals lie at the opposite end."
        viewBox="0 0 350 330"
      >
        <g fill="none" strokeLinecap="round">
          <path stroke="#1b785b" strokeWidth="13" d="M58 300 Q131 291 110 213 Q76 64 163 44" />
          <path stroke="#c5ebc9" strokeWidth="8" d="M58 300 Q131 291 110 213 Q76 64 163 44" />
          <path
            fill="#e6f6d6"
            stroke="#278050"
            strokeWidth="5"
            d="M155 269 C77 241 76 35 165 35 C258 35 258 245 177 269"
          />
          <path
            stroke="#5f8c38"
            strokeWidth="4"
            fill="#fff4cf"
            d="M155 251 C98 227 96 52 165 52 C237 52 236 228 177 251"
          />
          <ellipse cx="166" cy="152" rx="44" ry="84" fill="#e4f3ff" stroke="#1962aa" strokeWidth="2" />
          {!after &&
            [150, 166, 182].map((x) => (
              <circle key={x} cx={x} cy={x === 166 ? 83 : 90} r="7" fill="#7835ab" />
            ))}
          {after ? (
            <circle cx="166" cy="142" r="15" fill="#1462c6" />
          ) : (
            <>
              <circle cx="156" cy="142" r="8" fill="#1462c6" />
              <circle cx="176" cy="142" r="8" fill="#1462c6" />
            </>
          )}
          {!after &&
            [148, 184].map((x) => <ellipse key={x} cx={x} cy="206" rx="8" ry="17" fill="#187e7d" />)}
          <ellipse cx="166" cy="200" rx={after ? 14 : 9} ry="15" fill="#ce5923" />
          <path
            stroke="#344768"
            strokeWidth="1.5"
            d="M166 35V23 M115 73H88 M124 119H77 M112 216H76 M107 273H79 M166 252V292 M200 172H233 M177 142H233 M174 198L232 213"
          />
          {!after && <path stroke="#344768" strokeWidth="1.5" d="M182 90H231 M184 210L230 249" />}
        </g>
        <g fontSize="13" fill="#102349" fontWeight="600">
          <text x="141" y="17">
            Chalaza
          </text>
          <text x="4" y="69">
            Integuments
          </text>
          <text x="5" y="115">
            Nucellus
          </text>
          <text x="9" y="212">
            Raphe
          </text>
          <text x="4" y="269">
            Funiculus
          </text>
          <text x="135" y="309">
            Micropyle
          </text>
          {!after && (
            <>
              <text x="235" y="94">
                Antipodals
              </text>
              <text x="235" y="254">
                Synergids
              </text>
            </>
          )}
          <text x="236" y="146">
            {after ? 'Endosperm' : 'Polar nuclei'}
          </text>
          <text x="236" y="176">
            Embryo sac
          </text>
          <text x="235" y="218">
            {after ? 'Zygote' : 'Egg cell'}
          </text>
        </g>
      </svg>
      <button className="outline print-hide" aria-pressed={after} onClick={() => toggle(!after)}>
        Show changes after fertilisation
      </button>
      <figcaption aria-live="polite">
        {after
          ? 'The egg forms the diploid zygote after fusion. The central cell gives rise to the endosperm. Synergids and antipodals usually degenerate.'
          : 'Anatropous ovule before fertilisation. The micropyle lies near the funiculus. Count the six cells around the ends and the central cell with two polar nuclei.'}{' '}
        Schematic, not to scale.
      </figcaption>
    </figure>
  )
}
