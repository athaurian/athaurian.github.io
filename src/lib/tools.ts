import type { Component } from "svelte";
import BashMark from "../components/marks/BashMark.svelte";
import CachyOSMark from "../components/marks/CachyOSMark.svelte";
import CMark from "../components/marks/CMark.svelte";
import CppMark from "../components/marks/CppMark.svelte";
import DockerMark from "../components/marks/DockerMark.svelte";
import ExpressMark from "../components/marks/ExpressMark.svelte";
import GithubActionsMark from "../components/marks/GithubActionsMark.svelte";
import GitMark from "../components/marks/GitMark.svelte";
import HeliumMark from "../components/marks/HeliumMark.svelte";
import JavaScriptMark from "../components/marks/JavaScriptMark.svelte";
import KittyMark from "../components/marks/KittyMark.svelte";
import LatexMark from "../components/marks/LatexMark.svelte";
import LuaMark from "../components/marks/LuaMark.svelte";
import MpvMark from "../components/marks/MpvMark.svelte";
import NeovimMark from "../components/marks/NeovimMark.svelte";
import NodeMark from "../components/marks/NodeMark.svelte";
import ObsidianMark from "../components/marks/ObsidianMark.svelte";
import OpenCodeMark from "../components/marks/OpenCodeMark.svelte";
import PythonMark from "../components/marks/PythonMark.svelte";
import SvelteMark from "../components/marks/SvelteMark.svelte";
import SwayMark from "../components/marks/SwayMark.svelte";
import TypeScriptMark from "../components/marks/TypeScriptMark.svelte";
import ViteMark from "../components/marks/ViteMark.svelte";

interface Tool {
  label: string;
  icon: Component<{ size?: number }>;
  stack?: "Languages" | "Frameworks" | "Tools";
  desktop?: number;
  link?: string;
}

const tools: Tool[] = [
  { label: "C", icon: CMark, stack: "Languages" },
  { label: "Python", icon: PythonMark, stack: "Languages" },
  { label: "JavaScript", icon: JavaScriptMark, stack: "Languages" },
  { label: "TypeScript", icon: TypeScriptMark, stack: "Languages" },
  {
    label: "Bash",
    desktop: 5,
    icon: BashMark,
    link: "https://www.gnu.org/software/bash/",
  },
  { label: "Lua", icon: LuaMark, stack: "Languages" },
  { label: "C++", icon: CppMark, stack: "Languages" },
  { label: "Svelte", icon: SvelteMark, stack: "Frameworks" },
  { label: "Vite", icon: ViteMark, stack: "Frameworks" },
  { label: "Node.js", icon: NodeMark, stack: "Frameworks" },
  { label: "LaTeX", icon: LatexMark, stack: "Frameworks" },
  { label: "Express", icon: ExpressMark, stack: "Frameworks" },
  { label: "Neovim", desktop: 4, icon: NeovimMark, link: "https://neovim.io" },
  { label: "OpenCode", icon: OpenCodeMark, stack: "Tools" },
  { label: "Docker", icon: DockerMark, stack: "Tools" },
  { label: "Git", icon: GitMark, stack: "Tools" },
  { label: "GitHub Actions", icon: GithubActionsMark, stack: "Tools" },
  { label: "CachyOS", desktop: 1, icon: CachyOSMark, link: "https://cachyos.org" },
  { label: "Sway", desktop: 2, icon: SwayMark, link: "https://swaywm.org" },
  { label: "kitty", desktop: 3, icon: KittyMark, link: "https://sw.kovidgoyal.net/kitty/" },
  { label: "Helium", desktop: 6, icon: HeliumMark, link: "https://helium.computer" },
  { label: "Obsidian", desktop: 7, icon: ObsidianMark, link: "https://obsidian.md" },
  { label: "mpv", desktop: 8, icon: MpvMark, link: "https://mpv.io" },
];

const desktopTools = tools
  .filter((tool) => tool.desktop)
  .sort((a, b) => (a.desktop ?? 0) - (b.desktop ?? 0));

interface StackGroup {
  label: string;
  items: Tool[];
}

export const stackGroups: StackGroup[] = [
  ...["Languages", "Frameworks", "Tools"].map((label) => ({
    label,
    items: tools.filter((tool) => tool.stack === label),
  })),
  {
    label: "Desktop",
    items: desktopTools,
  },
];
