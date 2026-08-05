export default function PolaroidFrame({ children, rotate = -4 }) {
  return (
    <div className="polaroid-frame" style={{ "--rotate": `${rotate}deg` }}>
      <div className="polaroid-photo">{children}</div>
      <span className="polaroid-caption">today's tasks</span>
    </div>
  );
}
