import { Folder } from "remotion";
import { MyComposition } from "./Composition";
import { ElevateCampusComposition } from "./brands/elevatecampus/template";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Folder name="elevateCAMPUS">
        <ElevateCampusComposition />
      </Folder>
    </>
  );
};
