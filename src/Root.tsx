import { Folder } from "remotion";
import { MyComposition } from "./Composition";
import { NadiaComposition } from "./brands/elevatecampus/nadia";
import { ElevateCampusComposition } from "./brands/elevatecampus/template";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Folder name="elevateCAMPUS">
        <ElevateCampusComposition />
        <NadiaComposition />
      </Folder>
    </>
  );
};
