import {academy} from '~/data/academy';

/**
 * The academy's original heraldry: a luna moth, drawn to a flame. The wax seal,
 * box foil and card backs all use this drawing, so replace them together.
 * The crest sets it in the academy's one lit window, with a lantern on each side
 * and the lake below.
 */
export function EmblemDefs() {
  return (
    <svg width="0" height="0" aria-hidden="true" className="ac-defs">
      <symbol id="ac-moth" viewBox="0 0 200 200">
        <g
          id="ac-moth-half"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path
            strokeWidth="2.6"
            d="M105 72C110 55 126 40 148 33C162 29 177 28 189 31C182 40 177 49 175 59C173 69 170 77 163 82.5C152 91 136 92 121 88C114 86 108 82 105 77Z"
          />
          <path
            strokeWidth="1.3"
            d="M107 70C114 57 129 45 149 39C160 35.5 172 34 182 34.5"
          />
          <path
            strokeWidth="1"
            opacity=".8"
            d="M110 74C124 69 141 58 158 41M110 77C126 75 148 68 172 57M112 80C128 81 148 79 168 74M110 90C119 104 126 118 128 134C129 146 131 158 139 171M112 90C126 100 140 107 156 109"
          />
          <circle cx="147" cy="61" r="7.2" strokeWidth="1.8" />
          <path
            fill="currentColor"
            stroke="none"
            d="M151.5 61a4.5 4.5 0 1 1-6-4.25 3.6 3.6 0 0 0 6 4.25Z"
          />
          <path
            strokeWidth="2.6"
            d="M106 84C117 92 133 95.5 149 94C159 96 163 106 159 116C155 126 146 131 141 141C136 152 138 166 149 180C133 175 122 162 121 147C120.5 136 117 127 112 117C108 108 105.5 97 106 84Z"
          />
          <circle cx="137" cy="112" r="5" strokeWidth="1.6" />
          <circle cx="137" cy="112" r="1.8" fill="currentColor" stroke="none" />
          <path strokeWidth="1.7" d="M102 60C105 47 112 38 122 33" />
          <path
            strokeWidth="1"
            d="M103.5 54l5 .8M105 49l5.6 1M107.5 44.5l5.6 1.5M111 40.5l5 2M103 54.5l-2.2-3.6M104.7 49.5l-1.7-4.2M107.2 44.8l-1-4.6M110.6 40.7l-.2-4.6M115 37l.8-4.2M115.5 37.2l4 2.2"
          />
        </g>
        <use href="#ac-moth-half" transform="matrix(-1 0 0 1 200 0)" />
        <g fill="currentColor">
          <circle cx="100" cy="63" r="4.6" />
          <path d="M100 68c5 0 7 4 7 9s-2.6 9-7 9-7-4-7-9 2-9 7-9Z" />
          <path d="M94.8 88h10.4c.8 9-1 20-5.2 29-4.2-9-6-20-5.2-29Z" />
          <path d="M100 129c1.5 6 8.5 10.5 8.5 18.5 0 6-3.8 9.8-8.5 9.8s-8.5-3.8-8.5-9.8c0-4 2-6.5 4-8.8.6 2 1.3 3 2.3 3.8C97.3 138 98 133 100 129Z" />
        </g>
      </symbol>
      <symbol id="ac-crest" viewBox="0 -16 240 252">
        <g
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path
            strokeWidth="2.4"
            d="M60 171V106C60 62 87 29 120 8C153 29 180 62 180 106V171"
          />
          <path
            strokeWidth="1"
            d="M67 171V107C67 67 91 37 120 18C149 37 173 67 173 107V171M85 60C95 63 101 60 104 51M155 60C145 63 139 60 136 51M67 118C73 116 76 112 76 106M173 118C167 116 164 112 164 106"
          />
          <path
            strokeWidth="1.3"
            d="M120-2V-13M141 2L143.5-9M99 2L96.5-9M164 10L169-1M76 10L71-1M182 26L190 17M58 26L50 17M195 46L205 39M45 46L35 39"
          />
          <g id="ac-crest-lantern">
            <path
              strokeWidth="1.8"
              d="M38 170V128M26 122H50V128H26ZM29 122L32 93H44L47 122M26 93H50L38 80ZM38 80V76M38 68A4 4 0 1 1 38 76A4 4 0 1 1 38 68"
            />
            <path
              fill="currentColor"
              stroke="none"
              d="M38 97C39 102 43 105 43 110A5 5 0 0 1 33 110C33 107 34 106 35 104C35.5 105.5 36 106 36.8 106.6C37 103 37 100 38 97Z"
            />
            <path
              strokeWidth="1.1"
              d="M20 108H14M22 96L17 93M55 108H58M54 96L57 94"
            />
          </g>
          <use href="#ac-crest-lantern" transform="matrix(-1 0 0 1 240 0)" />
          <path
            strokeWidth="1.2"
            d="M52 177C60 172 68 172 76 177S92 182 100 177 116 172 124 177 140 182 148 177 164 172 172 177 184 181 188 178M64 185C72 180 80 180 88 185S104 190 112 185 128 180 136 185 152 190 160 185 172 181 176 184"
          />
          <path
            strokeWidth="2"
            d="M26 194C74 208 166 208 214 194V219C166 233 74 233 26 219Z"
          />
          <path
            strokeWidth="1.8"
            d="M26 198L6 190L14 203L4 215L26 219M214 198L234 190L226 203L236 215L214 219"
          />
        </g>
        <use href="#ac-moth" x="69" y="52" width="102" height="102" />
        <path
          fill="currentColor"
          d="M120 27c.8 5.6 3.4 8.2 9 9-5.6.8-8.200 3.4-9 9-.8-5.6-3.4-8.200-9-9 5.6-.8 8.200-3.4 9-9Z"
        />
        <path
          id="ac-crest-line"
          fill="none"
          d="M30 213C76 226 164 226 210 213"
        />
        <text
          fill="currentColor"
          fontSize="15.5"
          letterSpacing="2.2"
          textAnchor="middle"
          style={{fontFamily: 'var(--display)'}}
        >
          <textPath href="#ac-crest-line" startOffset="50%">
            {academy.motto.toUpperCase()}
          </textPath>
        </text>
      </symbol>
    </svg>
  );
}

export function Crest({className}: {className?: string}) {
  return (
    <svg className={className} viewBox="0 0 240 252" aria-hidden="true">
      <use href="#ac-crest" />
    </svg>
  );
}

export function Moth({className}: {className?: string}) {
  return (
    <svg className={className} viewBox="0 0 200 200" aria-hidden="true">
      <use href="#ac-moth" />
    </svg>
  );
}
