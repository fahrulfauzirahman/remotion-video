import { Folder } from "remotion";
import { MyComposition } from "./Composition";
import { NadiaComposition } from "./brands/elevatecampus/nadia";
import { ElevateCampusComposition } from "./brands/elevatecampus/template";
import { FlatDemoComposition } from "./flat-demo";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      {/* Demo flat design standalone — sengaja di luar folder brand.
          Tidak memakai template/token/font elevateCAMPUS sama sekali. */}
      <FlatDemoComposition />
      <Folder name="elevateCAMPUS">
        <ElevateCampusComposition />
        <NadiaComposition />
      </Folder>
    </>
  );
};
