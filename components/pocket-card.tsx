import { cn } from "@/lib/utils";

type PocketCardProps = {
  amount: string;
  name: string;
  meta?: string;
  className?: string;
  icon?: string; color?: string;
};

/** Figma PocketCard 938:3682. Navigation is provided by the caller. */
export function PocketCard({ amount, name, meta, className, icon, color }: PocketCardProps) {
  return (
    <div className={cn("pocket-card", className)} data-component="pocket-card">
      <div className="pocket-card__amount">
        <p className="type-title-m">{amount}</p>
        {color && icon ? <span className="goal-icon" style={{background:color,mask:"url("+icon+") center/contain no-repeat"}}/> : icon && <img src={icon} alt="" />}
      </div>
      <p className="type-label-l">{name}</p>
      {meta ? <p className="type-caption pocket-card__meta">{meta}</p> : null}
    </div>
  );
}
