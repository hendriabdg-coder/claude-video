import { Composition } from "remotion";
import { SplitEdit } from "./SplitEdit";
import { SEGMENTS } from "./timeline";
import { CeoNvidia } from "./reels/CeoNvidia";
import CEO from "./reels/ceo-nvidia-data.json";
import { OpenaiDigugat } from "./reels/OpenaiDigugat";
import OAI from "./reels/openai-digugat-data.json";
import { Mekari } from "./reels/Mekari";
import MEK from "./reels/mekari-data.json";
import { MekariC } from "./reels/MekariC";
import MEKC from "./reels/mekari-c-data.json";
import { RekorRsa } from "./reels/RekorRsa";
import RSA from "./reels/rsa-data.json";
import { RemModel } from "./reels/RemModel";
import REM from "./reels/rem-data.json";
import { AnthropicRem } from "./reels/AnthropicRem";
import AREM from "./reels/arem-data.json";
import { PeringatanPqc } from "./reels/PeringatanPqc";
import PQC from "./reels/pqc-data.json";
import { NistPqc } from "./reels/NistPqc";
import NIST from "./reels/nist-data.json";
import { RapMonster } from "./reels/RapMonster";
import RAP from "./reels/rap-data.json";
import { Gws62 } from "./reels/Gws62";
import GWS from "./reels/gws-data.json";
import { ProfilEndrich } from "./reels/ProfilEndrich";
import PROFIL from "./reels/profil-data.json";
export const FPS = 30;
export const Root = () => (
  <>
  <Composition id="SplitEdit" component={SplitEdit} width={1920} height={1080} fps={FPS}
    durationInFrames={Math.round(SEGMENTS[SEGMENTS.length - 1].to * FPS)} />
    {/* reel 9:16 motion (2026-11-24) */}
    <Composition id="CeoNvidia" component={CeoNvidia} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(CEO.dur * FPS)} />
    <Composition id="OpenaiDigugat" component={OpenaiDigugat} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(OAI.dur * FPS)} />
    <Composition id="Mekari" component={Mekari} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(MEK.dur * FPS)} />
    <Composition id="MekariC" component={MekariC} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(MEKC.dur * FPS)} />
    <Composition id="RekorRsa" component={RekorRsa} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(RSA.dur * FPS)} />
    <Composition id="RemModel" component={RemModel} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(REM.dur * FPS)} />
    <Composition id="AnthropicRem" component={AnthropicRem} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(AREM.dur * FPS)} />
    <Composition id="PeringatanPqc" component={PeringatanPqc} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(PQC.dur * FPS)} />
    <Composition id="NistPqc" component={NistPqc} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(NIST.dur * FPS)} />
    {/* lyric video "lirik sebagai kode" (2026-12-08) */}
    <Composition id="RapMonster" component={RapMonster} width={1080} height={1920} fps={FPS} durationInFrames={Math.floor(RAP.dur * FPS)} />
    <Composition id="Gws62" component={Gws62} width={1080} height={1920} fps={FPS} durationInFrames={Math.round((GWS.words[GWS.words.length - 1].e + 2.6) * FPS)} />
    {/* reel perkenalan gaya portofolio titik merah (2026-12-10) */}
    <Composition id="ProfilEndrich" component={ProfilEndrich} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(PROFIL.dur * FPS)} />
  </>
);
