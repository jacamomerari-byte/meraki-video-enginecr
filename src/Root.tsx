import { Composition, staticFile } from "remotion";
import { demo } from "./data/demo";
import "./fonts";
import { FPS, totalFrames, validateEdit } from "./lib/edit";
import { Reel } from "./Reel";

export const Root = () => (
  <Composition
    id="Reel"
    component={Reel}
    width={1080}
    height={1920}
    fps={FPS}
    durationInFrames={300}
    defaultProps={demo}
    calculateMetadata={async ({ props }) => {
      const captions = props.captionsSrc ? await fetch(staticFile(props.captionsSrc)).then((r) => r.json()) : props.captions;
      const edit = { ...props, captions };
      validateEdit(edit);
      return { props: edit, durationInFrames: totalFrames(edit) };
    }}
  />
);
