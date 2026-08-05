// A scalloped (bumpy) edge, like scrapbook paper or a photo border.
// Stretches to fill its container's width via preserveAspectRatio="none",
// so it always lines up regardless of card width.
export default function ScallopEdge({ color = "#fff", flip = false }) {
  return (
    <svg
      className={`scallop-edge ${flip ? "flip" : ""}`}
      viewBox="0 0 100 6"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M0,6 Q2.5,0 5,6 T10,6 T15,6 T20,6 T25,6 T30,6 T35,6 T40,6 T45,6 T50,6 T55,6 T60,6 T65,6 T70,6 T75,6 T80,6 T85,6 T90,6 T95,6 T100,6 Z"
        fill={color}
      />
    </svg>
  );
}
