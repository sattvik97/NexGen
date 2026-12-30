import {academy} from '~/data/academy';

/**
 * The academy's original heraldry: a luna moth, drawn to a flame. The wax seal,
 * box foil and card backs all use this drawing, so replace them together.
 * The crest sets it in the academy's one lit window, above the motto.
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
      <symbol id="ac-corner" viewBox="0 0 100 100">
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        >
          <path d="M6 60C28 58 58 28 60 6M14 14C26 16 34 22 40 32C30 34 20 28 14 14ZM14 14C16 26 22 34 32 40C34 30 28 20 14 14ZM60 6C66 16 80 18 90 12M6 60C16 66 18 80 12 90" />
          <path strokeWidth=".9" d="M6 72C36 69 69 36 72 6M14 14L36 36" />
        </g>
        <g fill="currentColor">
          <circle cx="50" cy="50" r="2.6" />
          <circle cx="93" cy="10" r="1.8" />
          <circle cx="10" cy="93" r="1.8" />
        </g>
      </symbol>
      <symbol id="ac-crest" viewBox="0 0 240 220">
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
            d="M67 172V107C67 67 91 37 120 18C149 37 173 67 173 107V172"
          />
          <path
            strokeWidth="1"
            d="M85 60C95 63 101 60 104 51M155 60C145 63 139 60 136 51M67 118C73 116 76 112 76 106M173 118C167 116 164 112 164 106"
          />
          <g id="ac-crest-candle">
            <path
              strokeWidth="1.8"
              d="M30 168V112C30 108 46 108 46 112V170M38 109V102"
            />
            <path
              strokeWidth="1"
              d="M30 114C33 114 32 124 35 124S37 118 40 118 42 130 46 128"
            />
            <path
              fill="currentColor"
              stroke="none"
              d="M38 74C40 83 47 87 47 95A9 9 0 0 1 29 95C29 90.500 31 88 33.500 84.500C34 87 35 88.500 36.500 89.500C36.700 84 36.400 79 38 74Z"
            />
            <path
              strokeWidth="1.1"
              d="M20 92L15 91M22 81L18 78M56 92L60 91M54 81L57 78.500M38 66V61"
            />
          </g>
          <use href="#ac-crest-candle" transform="matrix(-1 0 0 1 240 0)" />
          <path
            strokeWidth="2"
            d="M26 176C74 190 166 190 214 176V201C166 215 74 215 26 201Z"
          />
          <path
            strokeWidth="1.8"
            d="M26 180L6 172L14 185L4 197L26 201M214 180L234 172L226 185L236 197L214 201"
          />
        </g>
        <use href="#ac-moth" x="69" y="52" width="102" height="102" />
        <path
          fill="currentColor"
          d="M120 27c.8 5.600 3.400 8.200 9 9-5.600.8-8.200 3.400-9 9-.8-5.600-3.400-8.200-9-9 5.600-.8 8.200-3.400 9-9Z"
        />
        <path
          id="ac-crest-line"
          fill="none"
          d="M30 195C76 208 164 208 210 195"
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
    <svg className={className} viewBox="0 0 240 220" aria-hidden="true">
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
