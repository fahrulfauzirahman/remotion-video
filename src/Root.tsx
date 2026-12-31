import { Folder } from "remotion";
import { MyComposition } from "./Composition";
import { NadiaComposition } from "./brands/elevatecampus/nadia";
import { ElevateCampusComposition } from "./brands/elevatecampus/template";
import { FlatDemoComposition } from "./flat-demo";
import { NewFlatCampusComposition } from "./new-flat-campus";
import { GalauJurusanComposition } from "./galau-jurusan";
import { GalauJurusanV2Composition } from "./galau-jurusan-v2";
import { GalauJurusanV3Composition } from "./galau-jurusan-v3";
import { TakutApaComposition } from "./takut-apa";
import { CampusVariantsShowcaseComposition } from "./campus-variants-showcase";
import { ViralSampleComposition } from "./viral-sample";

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
      {/* v2 Reels hook SMA 27s: VO cepat, safe-zone penuh, palet elevateCAMPUS. */}
      <GalauJurusanV2Composition />
      {/* v3: VO semangat 21s + kamera zoom/pan per beat, penutup tanpa "bisa kok". */}
      <GalauJurusanV3Composition />
      {/* "Kamu Sebenarnya Takut Apa?" 30s — direct-to-camera, kamera grand per beat. */}
      <TakutApaComposition />
      {/* Showcase 5 varian template dari CampusStudent beku (female/sma/scientist/business/medical). */}
      <CampusVariantsShowcaseComposition />
      {/* Sample viral 30s "Lima Jurusan, Satu Masa Depan Kamu" — kelima varian, VO+caption, kamera talent. */}
      <ViralSampleComposition />
      <Folder name="elevateCAMPUS">
        <ElevateCampusComposition />
        <NadiaComposition />
      </Folder>
    </>
  );
};
