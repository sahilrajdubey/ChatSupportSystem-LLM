import type { ReactNode } from 'react'

export type IconName =
  | 'arrow'
  | 'clock'
  | 'code'
  | 'help'
  | 'leaf'
  | 'message'
  | 'plus'
  | 'send'
  | 'sparkle'

const paths: Record<IconName, ReactNode> = {
  arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
  code: (
    <>
      <path d="m8 8-4 4 4 4m8-8 4 4-4 4m-3-10-2 12" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  help: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.6 9a2.5 2.5 0 0 1 4.8 1c0 1.7-2.4 2.1-2.4 3.8M12 17.5h.01" />
    </>
  ),
  leaf: (
    <>
      <path d="M20 4c-8 0-13 3.5-13 9a5 5 0 0 0 5 5c5.5 0 8-6 8-14Z" />
      <path d="M4 20c2.5-5 6-8 11-11" />
    </>
  ),
  message: (
    <>
      <path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-9.5A7.5 7.5 0 0 1 10.5 4h2A7.5 7.5 0 0 1 20 11.5Z" />
      <path d="M8 11h8M8 14h5" />
    </>
  ),
  plus: <path d="M12 5v14m-7-7h14" />,
  send: (
    <>
      <path d="m21 3-7.2 18-3.7-7.1L3 10.2 21 3Z" />
      <path d="M10.1 13.9 15 9" />
    </>
  ),
  sparkle: (
    <>
      <path d="m12 3 1.6 5.4L19 10l-5.4 1.6L12 17l-1.6-5.4L5 10l5.4-1.6L12 3Z" />
      <path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z" />
    </>
  ),
}

type IconProps = {
  name: IconName
}

function Icon({ name }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      className="icon"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
      viewBox="0 0 24 24"
    >
      {paths[name]}
    </svg>
  )
}

export default Icon
