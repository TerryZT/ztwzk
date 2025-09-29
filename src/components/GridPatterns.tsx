import type { SVGProps } from "react";

const sharedProps = {
  stroke: "currentColor",
  strokeWidth: 1,
  strokeDasharray: "2 2",
  vectorEffect: "non-scaling-stroke",
};

export const TianZiGe = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 100 100" {...props} className="grid-line text-gray-300">
    <line x1="0" y1="50" x2="100" y2="50" {...sharedProps} />
    <line x1="50" y1="0" x2="50" y2="100" {...sharedProps} />
  </svg>
);

export const MiZiGe = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 100 100" {...props} className="grid-line text-gray-300">
    <line x1="0" y1="50" x2="100" y2="50" {...sharedProps} />
    <line x1="50" y1="0" x2="50" y2="100" {...sharedProps} />
    <line x1="0" y1="0" x2="100" y2="100" {...sharedProps} />
    <line x1="100" y1="0" x2="0" y2="100" {...sharedProps} />
  </svg>
);

export const HuiGongGe = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 100 100" {...props} className="grid-line text-gray-300">
     <rect x="15" y="15" width="70" height="70" {...sharedProps} fill="none" />
     <line x1="0" y1="50" x2="100" y2="50" {...sharedProps} />
    <line x1="50" y1="0" x2="50" y2="100" {...sharedProps} />
  </svg>
);
