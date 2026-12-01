/* One Lucide icon for each concept of the Ontology. */
import type { AstroComponent } from "@lucide/astro";
import Activity from "@lucide/astro/icons/activity";
import AlarmClock from "@lucide/astro/icons/alarm-clock";
import AppWindow from "@lucide/astro/icons/app-window";
import ArrowLeftRight from "@lucide/astro/icons/arrow-left-right";
import ArrowRightLeft from "@lucide/astro/icons/arrow-right-left";
import ArrowUpRight from "@lucide/astro/icons/arrow-up-right";
import Ban from "@lucide/astro/icons/ban";
import BellRing from "@lucide/astro/icons/bell-ring";
import BookOpen from "@lucide/astro/icons/book-open";
import Box from "@lucide/astro/icons/box";
import Braces from "@lucide/astro/icons/braces";
import Briefcase from "@lucide/astro/icons/briefcase";
import Cable from "@lucide/astro/icons/cable";
import CalendarClock from "@lucide/astro/icons/calendar-clock";
import ChartColumn from "@lucide/astro/icons/chart-column";
import CircleAlert from "@lucide/astro/icons/circle-alert";
import Clock from "@lucide/astro/icons/clock";
import Component from "@lucide/astro/icons/component";
import Cookie from "@lucide/astro/icons/cookie";
import Database from "@lucide/astro/icons/database";
import Download from "@lucide/astro/icons/download";
import FileBraces from "@lucide/astro/icons/file-braces";
import FileCode from "@lucide/astro/icons/file-code";
import FileLock from "@lucide/astro/icons/file-lock";
import FingerprintPattern from "@lucide/astro/icons/fingerprint-pattern";
import FolderOpen from "@lucide/astro/icons/folder-open";
import Footprints from "@lucide/astro/icons/footprints";
import Gauge from "@lucide/astro/icons/gauge";
import GitFork from "@lucide/astro/icons/git-fork";
import GitMerge from "@lucide/astro/icons/git-merge";
import GlobeLock from "@lucide/astro/icons/globe-lock";
import HardDrive from "@lucide/astro/icons/hard-drive";
import HeartPulse from "@lucide/astro/icons/heart-pulse";
import Hourglass from "@lucide/astro/icons/hourglass";
import Inbox from "@lucide/astro/icons/inbox";
import KeyRound from "@lucide/astro/icons/key-round";
import Layers from "@lucide/astro/icons/layers";
import Layers2 from "@lucide/astro/icons/layers-2";
import Link from "@lucide/astro/icons/link";
import ListOrdered from "@lucide/astro/icons/list-ordered";
import Loader from "@lucide/astro/icons/loader";
import Lock from "@lucide/astro/icons/lock";
import LogIn from "@lucide/astro/icons/log-in";
import Logs from "@lucide/astro/icons/logs";
import Mail from "@lucide/astro/icons/mail";
import MessageCircleQuestionMark from "@lucide/astro/icons/message-circle-question-mark";
import MessageSquare from "@lucide/astro/icons/message-square";
import MessageSquareWarning from "@lucide/astro/icons/message-square-warning";
import MonitorPlay from "@lucide/astro/icons/monitor-play";
import MousePointerClick from "@lucide/astro/icons/mouse-pointer-click";
import Network from "@lucide/astro/icons/network";
import Package from "@lucide/astro/icons/package";
import PackagePlus from "@lucide/astro/icons/package-plus";
import Palette from "@lucide/astro/icons/palette";
import PersonStanding from "@lucide/astro/icons/person-standing";
import PlugZap from "@lucide/astro/icons/plug-zap";
import Puzzle from "@lucide/astro/icons/puzzle";
import Radio from "@lucide/astro/icons/radio";
import RadioTower from "@lucide/astro/icons/radio-tower";
import Reply from "@lucide/astro/icons/reply";
import Route from "@lucide/astro/icons/route";
import Rows3 from "@lucide/astro/icons/rows-3";
import ScrollText from "@lucide/astro/icons/scroll-text";
import Send from "@lucide/astro/icons/send";
import Server from "@lucide/astro/icons/server";
import Shapes from "@lucide/astro/icons/shapes";
import Sheet from "@lucide/astro/icons/sheet";
import ShieldAlert from "@lucide/astro/icons/shield-alert";
import ShieldCheck from "@lucide/astro/icons/shield-check";
import SlidersHorizontal from "@lucide/astro/icons/sliders-horizontal";
import Smartphone from "@lucide/astro/icons/smartphone";
import Split from "@lucide/astro/icons/split";
import SquareFunction from "@lucide/astro/icons/square-function";
import SquareTerminal from "@lucide/astro/icons/square-terminal";
import Tag from "@lucide/astro/icons/tag";
import Terminal from "@lucide/astro/icons/terminal";
import TestTube from "@lucide/astro/icons/test-tube";
import TextCursorInput from "@lucide/astro/icons/text-cursor-input";
import Timer from "@lucide/astro/icons/timer";
import TriangleAlert from "@lucide/astro/icons/triangle-alert";
import Unplug from "@lucide/astro/icons/unplug";
import User from "@lucide/astro/icons/user";
import Waypoints from "@lucide/astro/icons/waypoints";
import Wrench from "@lucide/astro/icons/wrench";
import Zap from "@lucide/astro/icons/zap";

export const icons: Record<string, AstroComponent> = {
  "request": Send,
  "route": Route,
  "dependency": PlugZap,
  "resource": Package,
  "response": Reply,
  "event-stream": Radio,
  "websocket": ArrowLeftRight,
  "refusal": Ban,
  "input": TextCursorInput,
  "outbound-call": ArrowUpRight,
  "server": Server,
  "middleware": Layers2,
  "cors": GlobeLock,
  "static-files": FolderOpen,
  "health-check": HeartPulse,
  "json-shape": Braces,
  "json-kind": Tag,
  "schema-walk": Footprints,
  "json-schema": FileBraces,
  "zod-schema": FileCode,
  "browser-codec": FileLock,
  "api-blueprint": BookOpen,
  "database": Database,
  "connection-target": Cable,
  "connection": Link,
  "pool": ArrowRightLeft,
  "transaction": Layers,
  "statement": ScrollText,
  "row": Rows3,
  "migration": GitMerge,
  "test-database": TestTube,
  "migration-source": PackagePlus,
  "bulk-copy": Sheet,
  "id": FingerprintPattern,
  "job": Briefcase,
  "job-kind": Shapes,
  "job-handler": SquareFunction,
  "queue": ListOrdered,
  "runner": PersonStanding,
  "delay": Hourglass,
  "notification": BellRing,
  "broadcast": RadioTower,
  "background-work": Split,
  "domain-event": Zap,
  "schedule": CalendarClock,
  "session": Cookie,
  "bearer-token": KeyRound,
  "oauth-sign-in": LogIn,
  "forgery-check": ShieldAlert,
  "rate-limit": Timer,
  "identity": User,
  "permission": ShieldCheck,
  "log": Logs,
  "trace": Waypoints,
  "metrics": Gauge,
  "secret": Lock,
  "config": SlidersHorizontal,
  "email": Mail,
  "clock": Clock,
  "alarm": AlarmClock,
  "mcp-tool": Wrench,
  "tool-question": MessageCircleQuestionMark,
  "mcp-call": Unplug,
  "route-client": Network,
  "component": Component,
  "island": Puzzle,
  "signal": Activity,
  "store": Box,
  "browser-storage": HardDrive,
  "fetched-data": Download,
  "context": GitFork,
  "accessible-primitive": MousePointerClick,
  "design-system": Palette,
  "field-error": CircleAlert,
  "alert": TriangleAlert,
  "toast": MessageSquare,
  "loading-placeholder": Loader,
  "empty-state": Inbox,
  "confirm-dialog": MessageSquareWarning,
  "chart": ChartColumn,
  "command-form": TextCursorInput,
  "live-view": MonitorPlay,
  "terminal-app": SquareTerminal,
  "terminal-view": Terminal,
  "desktop-app": AppWindow,
  "mobile-app": Smartphone,
};
