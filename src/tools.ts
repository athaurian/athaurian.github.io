import type { Component } from "svelte";
import BashMark from "./BashMark.svelte";
import CachyOSMark from "./CachyOSMark.svelte";
import CMark from "./CMark.svelte";
import CppMark from "./CppMark.svelte";
import DockerMark from "./DockerMark.svelte";
import ExpressMark from "./ExpressMark.svelte";
import GithubActionsMark from "./GithubActionsMark.svelte";
import GitMark from "./GitMark.svelte";
import HeliumMark from "./HeliumMark.svelte";
import JavaScriptMark from "./JavaScriptMark.svelte";
import KittyMark from "./KittyMark.svelte";
import LatexMark from "./LatexMark.svelte";
import LuaMark from "./LuaMark.svelte";
import MpvMark from "./MpvMark.svelte";
import NeovimMark from "./NeovimMark.svelte";
import NodeMark from "./NodeMark.svelte";
import ObsidianMark from "./ObsidianMark.svelte";
import OpenCodeMark from "./OpenCodeMark.svelte";
import PythonMark from "./PythonMark.svelte";
import SvelteMark from "./SvelteMark.svelte";
import SwayMark from "./SwayMark.svelte";
import TypeScriptMark from "./TypeScriptMark.svelte";
import ViteMark from "./ViteMark.svelte";

export interface Tool {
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
    stack: "Languages",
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

export interface StackGroup {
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
    // Bash is also listed under Languages, so this is a separate order.
    items: desktopTools,
  },
];
