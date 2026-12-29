/**
 * The academy's original heraldry: a luna moth, drawn to a flame. The wax seal,
 * box foil and card backs all use this drawing, so replace them together.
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
