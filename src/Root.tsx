import { Folder } from "remotion";
import { MyComposition } from "./Composition";
import { NadiaComposition } from "./brands/elevatecampus/nadia";
import { ElevateCampusComposition } from "./brands/elevatecampus/template";
import { FlatDemoComposition } from "./flat-demo";
import { NewFlatCampusComposition } from "./new-flat-campus";
import { GalauJurusanComposition } from "./galau-jurusan";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      {/* Demo flat design standalone — sengaja di luar folder brand.
          Tidak memakai template/token/font elevateCAMPUS sama sekali. */}
      <FlatDemoComposition />
      {/* Demo baru pakai SVG kit "Rig mahasiswa elevateCAMPUS" (rig per grup asli). */}
      <NewFlatCampusComposition />
      {/* Video galau pilih jurusan (34s, VO+caption) — pakai CampusStudent beku. */}
      <GalauJurusanComposition />
      <Folder name="elevateCAMPUS">
        <ElevateCampusComposition />
        <NadiaComposition />
      </Folder>
    </>
  );
};
