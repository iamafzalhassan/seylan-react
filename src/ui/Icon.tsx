import paths from "./icons.json";

export type IconName = keyof typeof paths;

interface IconProps {
  readonly size?: number;

  readonly name: IconName;
}

export const Icon = ({ size = 20, name }: IconProps) => <svg aria-hidden="true" fill="none" height={size} stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" viewBox="0 0 24 24" width={size}><path d={paths[name]} /></svg>;
