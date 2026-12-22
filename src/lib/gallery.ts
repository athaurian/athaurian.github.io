import beachSunrise from "../assets/gallery/beach-sunrise.webp";
import canyonRoad from "../assets/gallery/canyon-road.webp";
import forestCanopy from "../assets/gallery/forest-canopy.webp";
import forestPath from "../assets/gallery/forest-path.webp";
import lakeCabin from "../assets/gallery/lake-cabin.webp";
import mistyRidges from "../assets/gallery/misty-ridges.webp";
import mountainLakeDawn from "../assets/gallery/mountain-lake-dawn.webp";
import mountainsAboveClouds from "../assets/gallery/mountains-above-clouds.webp";
import starryPeaks from "../assets/gallery/starry-peaks.webp";
import turquoiseLake from "../assets/gallery/turquoise-lake.webp";
import waterfallBridge from "../assets/gallery/waterfall-bridge.webp";
import yosemiteElk from "../assets/gallery/yosemite-elk.webp";

export interface GalleryPhoto {
  label: string;
  alt: string;
  src: string;
  width: number;
  height: number;
}

export const galleryPhotos: GalleryPhoto[] = [
  {
    label: "Waterfall",
    alt: "A narrow waterfall drops beneath a small bridge in a green forest.",
    src: waterfallBridge,
    width: 750,
    height: 1125,
  },
  {
    label: "Forest path",
    alt: "A sunlit path runs through tall trees in a forest.",
    src: forestPath,
    width: 900,
    height: 599,
  },
  {
    label: "Alpine dawn",
    alt: "Pink dawn light over a still alpine lake and rocky mountain peaks.",
    src: mountainLakeDawn,
    width: 900,
    height: 600,
  },
  {
    label: "Canyon road",
    alt: "A straight road leads between red canyon walls toward distant mountains.",
    src: canyonRoad,
    width: 750,
    height: 1125,
  },
  {
    label: "Lake cabin",
    alt: "A wooden cabin sits beside a mountain lake below steep cliffs.",
    src: lakeCabin,
    width: 900,
    height: 600,
  },
  {
    label: "Turquoise lake",
    alt: "A small boat floats on a clear turquoise mountain lake.",
    src: turquoiseLake,
    width: 900,
    height: 600,
  },
  {
    label: "Above the clouds",
    alt: "Snowy mountain peaks rise above a sea of clouds at sunset.",
    src: mountainsAboveClouds,
    width: 900,
    height: 600,
  },
  {
    label: "Shoreline",
    alt: "Gentle waves reach a sandy beach under a soft sunrise sky.",
    src: beachSunrise,
    width: 900,
    height: 598,
  },
  {
    label: "Canopy",
    alt: "A circle of tall trees frames the sky from below.",
    src: forestCanopy,
    width: 750,
    height: 1124,
  },
  {
    label: "Milky Way",
    alt: "The Milky Way glows above a dark mountain ridge.",
    src: starryPeaks,
    width: 900,
    height: 601,
  },
  {
    label: "Yosemite meadow",
    alt: "Two elk graze in a golden meadow below a tall granite mountain.",
    src: yosemiteElk,
    width: 750,
    height: 1238,
  },
  {
    label: "Misty ridges",
    alt: "Layered ridges fade into pale mist under a warm morning sky.",
    src: mistyRidges,
    width: 750,
    height: 1125,
  },
];
