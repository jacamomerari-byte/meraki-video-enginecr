import type { Caption } from "@remotion/captions";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { AbsoluteFill } from "remotion";
import { Grain } from "./components/Grain";
import { liquidWipe } from "./components/LiquidWipe";
import { Subtitles } from "./components/Subtitles";
import { Closing } from "./scenes/Closing";
import { Drop } from "./scenes/Drop";
import { Editorial } from "./scenes/Editorial";
import { color } from "./theme";

// 108 + 116 - 28 (solape) + 104 = 300 fotogramas = 10 s a 30 fps.
// Drop -> Closing es un corte oculto: el acercamiento ya llenó el cuadro.
export const CLOSING_START = 196;
const WIPE = 28;

export const MerakiPoc = ({ captions }: { captions: Caption[] }) => (
  <AbsoluteFill style={{ backgroundColor: color.beige }}>
    <TransitionSeries>
      <TransitionSeries.Sequence name="Editorial" durationInFrames={108}>
        <Editorial />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={liquidWipe()} timing={linearTiming({ durationInFrames: WIPE })} />
      <TransitionSeries.Sequence name="Gota monocromática" durationInFrames={116}>
        <Drop />
      </TransitionSeries.Sequence>
      <TransitionSeries.Sequence name="Cierre" durationInFrames={104}>
        <Closing />
      </TransitionSeries.Sequence>
    </TransitionSeries>
    <Subtitles captions={captions} lightFrom={CLOSING_START} />
    <Grain />
  </AbsoluteFill>
);
