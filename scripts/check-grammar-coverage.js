#!/usr/bin/env node

import { readFileSync } from "node:fs";
import { performance } from "node:perf_hooks";

import {
  collectGrammarPatterns,
  collectLiteralWords,
  collectScopeNames,
  compilePatterns,
  isSemanticPattern,
  matchesFullPhrase,
} from "./grammar-patterns.js";

const grammarPath = new URL("../grammars/bird2.tmLanguage.json", import.meta.url);
const grammar = JSON.parse(readFileSync(grammarPath, "utf8"));
const grammarPatterns = collectGrammarPatterns(grammar.repository);
const semanticPatterns = compilePatterns(grammarPatterns).filter(isSemanticPattern);
const literalWords = collectLiteralWords(grammarPatterns);
const scopeNames = collectScopeNames(grammar.repository);

const repository = grammar.repository ?? {};
const phrasePattern = repository["protocol-phrases"]?.patterns?.find(
  (pattern) => pattern.name === "keyword.other.radv.phrase.bird",
);
if (!phrasePattern || !phrasePattern.match) {
  console.error("Error: RADV phrase pattern not found in grammar");
  process.exit(1);
}
const radvPhraseRegex = new RegExp(phrasePattern.match, "gi");

const checks = [
  {
    label: "BIRD 2.20 / 3.4 channel options and CLI",
    tokens: ["host", "prefix", "ignore otc", "show radv interfaces", "evpn_esi"],
  },
  {
    label: "BIRD 2.19 protocol keywords",
    tokens: ["bridge", "evpn"],
  },
  {
    label: "BIRD 2.19 / 3.3 upstream keyword audit",
    tokens: [
      "aspa_providers",
      "auth",
      "autonomous",
      "bug",
      "cli",
      "double",
      "drop",
      "ead",
      "es",
      "fatal",
      "filename",
      "high",
      "imet",
      "info",
      "ipv4_mc",
      "ipv6_mc",
      "krt_lock_sstresh",
      "krt_sstresh",
      "low",
      "medium",
      "pri",
      "ra_lifetime",
      "ra_preference",
      "repeat",
      "roa",
      "sec",
      "setkey",
      "short",
      "single",
      "skip",
      "station",
      "tag",
      "trace",
      "trie",
      "udp",
      "v2",
      "v3",
    ],
  },
  {
    label: "BIRD 2.19 / 3.3 upstream enum constants",
    tokens: [
      "AF_IPV4",
      "AF_IPV6",
      "KBR_SRC_BIRD",
      "KBR_SRC_DYNAMIC",
      "KBR_SRC_LOCAL",
      "KBR_SRC_STATIC",
    ],
  },
  {
    label: "BIRD 3.3 filter and route attribute additions",
    tokens: [
      "mac",
      "mac set",
      "&",
      "|",
      "local_metric",
      "nexthop",
      "hostentry",
      "flowspec_valid",
      "roa_aggregated",
      "bgp_mp_reach_nlri",
      "bgp_mp_unreach_nlri",
      "bgp_as4_path",
      "bgp_as4_aggregator",
      "bgp_unknown_0x2a",
      "iface_bridge_vlan_filtering",
      "proto_protocol_type",
      "bgp_in_conn_state",
    ],
  },
  {
    label: "BIRD 2.19 / 3.3 exact CLI additions",
    tokens: [
      "configure",
      "debug events",
      "debug filters",
      "debug interfaces",
      "debug off",
      "debug packets",
      "debug routes",
      "debug states",
      "down",
      "graceful restart",
      "show ospf",
      "show ospf state",
      "show ospf topology",
      "timeformat long",
      "timeformat ms",
      "timeformat short",
      "timeformat us",
    ],
  },
  {
    label: "BIRD 2.19 EVPN route attributes",
    tokens: [
      "bgp_atomic_aggr",
      "bgp_aggregator",
      "bgp_aigp",
      "bgp_pmsi_tunnel",
      "bgp_otc",
      "babel_metric",
      "krt_prefsrc",
      "krt_realm",
      "radv_preference",
      "radv_lifetime",
    ],
  },
  {
    label: "BIRD 2.19 / 3.3 Linux route attributes",
    tokens: [
      "krt_window",
      "krt_rtt",
      "krt_rttvar",
      "krt_ssthresh",
      "krt_cwnd",
      "krt_advmss",
      "krt_reordering",
      "krt_hoplimit",
      "krt_initcwnd",
      "krt_rto_min",
      "krt_initrwnd",
      "krt_quickack",
      "krt_congctl",
      "krt_fastopen_no_cookie",
      "krt_lock_window",
      "krt_lock_rtt",
      "krt_lock_rttvar",
      "krt_lock_ssthresh",
      "krt_lock_cwnd",
      "krt_lock_advmss",
      "krt_lock_reordering",
      "krt_lock_hoplimit",
      "krt_lock_initcwnd",
      "krt_lock_rto_min",
      "krt_lock_initrwnd",
      "krt_lock_quickack",
      "krt_lock_congctl",
      "krt_lock_fastopen_no_cookie",
    ],
  },
  {
    label: "BIRD 2.19 EVPN method properties",
    tokens: ["vlan_id", "evpn_type", "evpn_tag", "evpn_esi", "router_ip"],
  },
  {
    label: "BIRD 2.19 / 3.3 net type constants",
    tokens: [
      "net_eth",
      "net_aspa",
      "net_evpn",
      "net_evpn_ead",
      "net_evpn_mac",
      "net_evpn_imet",
      "net_evpn_es",
      "net_neighbor",
      "ipv4-mpls",
      "ipv6-mpls",
      "ipv6-sadr",
      "vpn4-mc",
      "vpn4-mpls",
      "vpn6-mc",
      "vpn6-mpls",
      "neighbor",
    ],
  },
  {
    label: "BIRD 2.19 / 3.3 filter enum constants",
    tokens: [
      "scope_undefined",
      "rts_static_device",
      "rts_redirect",
      "rts_rpki",
      "rts_l3vpn",
      "rts_aggregated",
      "rtd_unicast",
      "origin_igp",
      "origin_egp",
      "origin_incomplete",
      "ra_pref_low",
      "ra_pref_medium",
      "ra_pref_high",
    ],
  },
  {
    label: "BIRD 2.19 / 3.3 channel phrases",
    tokens: [
      "ipv4 multicast",
      "ipv4 mpls",
      "ipv6 multicast",
      "ipv6 mpls",
      "vpn4 multicast",
      "vpn4 mpls",
      "vpn6 multicast",
      "vpn6 mpls",
      "ipv6 sadr",
    ],
  },
  {
    label: "BIRD 2.19 MPLS and protocol phrases",
    tokens: [
      "mpls domain",
      "label range",
      "encapsulation vxlan",
      "vlan filtering",
      "aspa providers",
      "authentication ao",
      "provider",
      "customer",
      "rs_server",
      "rs_client",
      "key",
      "keys",
      "secret",
      "keyword.other.device.bird",
      "preferred",
      "deprecated",
      "sha224",
    ],
  },
  {
    label: "BIRD 3.3 management phrases",
    tokens: [
      "thread group",
      "cork threshold",
      "route refresh export settle time",
      "digest settle time",
      "filter stacks",
      "express thread group",
      "max generation",
      "tx size warning",
    ],
  },
  {
    label: "BIRD 2.19 / 3.3 operations phrases",
    tokens: [
      "router id from",
      "vrf default",
      "receive limit",
      "import keep filtered",
      "rpki reload",
      "persist",
      "metric",
      "mrtdump",
      "timeformat",
      "preexport",
      "noexport",
      "exported",
      "stats",
      "count",
    ],
  },
  {
    label: "BIRD 2.19 / 3.3 protocol-specific phrases",
    tokens: [
      "route distinguisher",
      "import target",
      "export target",
      "route target",
      "tunnel device",
      "router address",
      "monitoring rib in pre_policy",
      "monitoring rib in post_policy",
      "solicited ra unicast",
      "router discovery",
      "split horizon",
      "link lsa suppression",
    ],
  },
  {
    label: "BIRD 2.19 / 3.3 core configuration phrases",
    tokens: [
      "graceful restart wait",
      "sorted",
      "trie",
      "debug all",
      "generate from",
      "generate to",
      "accept from",
      "accept to",
      "import limit",
      "export limit",
      "tx class",
      "tx dscp",
      "tx priority",
      "rx buffer",
      "tx length",
      "check link",
      "debug latency",
      "debug latency limit",
      "watchdog warning",
      "watchdog timeout",
      "min settle time",
      "max settle time",
      "gc threshold",
      "gc period",
      "export settle time",
      "allow bgp_local_pref",
      "allow bgp_med",
      "enable route refresh",
      "require extended next hop",
      "local role",
      "require roles",
      "rr cluster id",
      "confederation member",
      "hold time",
      "min hold time",
      "startup hold time",
      "path metric",
      "prefer older",
      "connect delay time",
      "connect retry time",
      "keepalive time",
      "min keepalive time",
      "send hold time",
      "error forget time",
      "error wait time",
      "merge paths",
      "netlink rx buffer",
      "mrtdump protocols",
    ],
  },
  {
    label: "BIRD 2.19 / 3.3 extended protocol phrases",
    tokens: [
      "enable enhanced route refresh",
      "require route refresh",
      "require enhanced route refresh",
      "enable as4",
      "require as4",
      "enable extended messages",
      "require extended messages",
      "require hostname",
      "require graceful restart",
      "require long lived graceful restart",
      "graceful restart aware",
      "min graceful restart time",
      "max graceful restart time",
      "long lived graceful restart aware",
      "min long lived stale time",
      "max long lived stale time",
      "allow as sets",
      "disable after error",
      "disable after cease",
      "prefix limit hit",
      "administrative shutdown",
      "peer deconfigured",
      "administrative reset",
      "connection rejected",
      "configuration change",
      "connection collision",
      "out of resources",
      "disable rx",
      "enforce first as",
      "neighbor range",
      "interface range",
      "send id",
      "recv id",
      "cmac aes128",
      "next hop address",
      "next hop self",
      "next hop prefer global",
      "next hop prefer local",
      "require add paths",
      "add paths rx",
      "add paths tx",
      "gateway direct",
      "mandatory",
      "secondary",
      "validate",
      "aigp",
      "aigp originate",
      "meta.next-hop-prefer-statement.bird",
      "meta.next-hop-keep-statement.bird",
      "meta.require-extended-next-hop-statement.bird",
      "meta.neighbor-role-statement.bird",
      "meta.neighbor-onlink-statement.bird",
      "next hop keep",
      "igp table",
      "system description",
      "system name",
      "tx buffer limit",
      "accept ipv4",
      "accept multihop",
      "min rx interval",
      "min tx interval",
      "zero udp6 checksum rx",
      "keyed md5",
      "meticulous keyed md5",
      "min ra interval",
      "max ra interval",
      "default lifetime",
      "current hop limit",
      "next header",
      "icmp type",
      "icmp code",
      "tcp flags",
      "route aspa",
      "always add path",
      "mode import",
      "mode export",
      "exp from",
      "exp to",
      "threshold min",
      "threshold max",
    ],
  },
  {
    label: "BIRD 2.19 / 3.3 aggregator phrases",
    tokens: ["peer table", "aggregate on", "merge by"],
  },
  {
    label: "BIRD 2.19 OSPF, Babel, and RPKI phrases",
    tokens: [
      "stub router",
      "graceful restart aware",
      "graceful restart time",
      "ecmp limit",
      "merge external",
      "instance id",
      "default nssa",
      "default cost",
      "default cost2",
      "translator stability",
      "virtual link",
      "real broadcast",
      "ptp netmask",
      "strict nonbroadcast",
      "show ospf neighbors",
      "show ospf topology all",
      "show ospf state all",
      "show ospf lsadb",
      "randomize router id",
      "next hop ipv4",
      "authentication mac permissive",
      "show babel interfaces",
      "show babel entries",
      "refresh keep",
      "retry keep",
    ],
  },
  {
    label: "BIRD 2.19 Static and RPKI phrases",
    tokens: [
      "recursive mpls",
      "show static",
      "igp table",
      "check link",
      "weight",
      "kernel table",
      "transport tcp",
      "transport ssh",
      "authentication none",
      "authentication md5",
      "expire keep",
    ],
  },
  {
    label: "BIRD 3 CLI diagnostics and management phrases",
    tokens: [
      "show threads",
      "show threads all",
      "reload filters",
      "reload filters in",
      "reload filters out",
      "partial",
      "dump tables",
      "dump attribute stats",
      "dump ao keys",
      "dump filter all",
      "show protocols all",
      "show interfaces summary",
      "show bfd sessions",
      "show bfd sessions address",
      "show bfd sessions direct",
      "show bfd sessions multihop",
      "show bfd sessions interface",
      "show bfd sessions dev",
      "show bfd sessions all",
      "show bfd sessions ipv4",
      "show bfd sessions ipv6",
      "mrt dump",
      "mrt dump table",
      "mrt dump where",
      "mrt dump to",
      "mrt dump filter",
      "show mpls ranges",
      "dump resources",
      "dump sockets",
      "dump attributes",
      "dump routes",
      "show memory",
      "show route primary",
      "timeformat iso",
      "configure soft",
      "configure timeout",
      "configure soft timeout",
      "configure confirm",
      "configure undo",
      "configure status",
      "configure check",
      "graceful restart",
      "merge paths limit",
      "show route for",
      "show route in",
      "show route table",
      "show route filter",
      "show route where",
      "show route all",
      "show route filtered",
      "show route import",
      "show route export",
      "show route exported",
      "show route preexport",
      "show route noexport",
      "show route protocol",
      "show route stats",
      "show route count",
      "export in",
      "dump events",
      "dump interfaces",
      "dump neighbors",
      "dump protocols",
      "label range static",
      "label range dynamic",
      "debug show route",
      "debug protocols",
      "states",
      "routes",
      "filters",
      "interfaces",
      "events",
      "packets",
      "debug channels",
      "debug tables",
      "debug commands",
      "messages",
      "restrict",
      "echo",
      "show status",
      "show protocols",
      "show interfaces",
      "reload in",
      "reload out",
      "enable",
      "disable",
      "restart",
      "debug",
      "mrtdump",
      "quit",
      "exit",
      "help",
      "timeformat route",
      "timeformat protocol",
      "timeformat base",
      "timeformat log",
    ],
  },
  {
    label: "BIRD 3 CLI symbol and protocol operation phrases",
    tokens: [
      "show symbols",
      "show symbols table",
      "show symbols filter",
      "show symbols function",
      "show symbols protocol",
      "show symbols template",
      "show babel neighbors",
      "show babel routes",
      "reload bgp",
      "reload bgp in",
      "reload bgp out",
    ],
  },
  {
    label: "BIRD 2 RIP and RADV protocol phrases",
    tokens: [
      "poison reverse",
      "demand circuit",
      "ecmp limit",
      "ecmp weight",
      "infinity",
      "ttl security",
      "ttl security tx only",
      "authentication plaintext",
      "authentication cryptographic",
      "propagate routes",
      "trigger",
      "managed",
      "other config",
      "reachable time",
      "retrans timer",
      "valid lifetime",
      "preferred lifetime",
      "lifetime mult",
      "rdnss",
      "rdnss local",
      "dnssl",
      "dnssl local",
      "ns",
      "domain",
      "custom option type",
      "custom option local",
      "value",
    ],
  },
  {
    label: "BIRD OSPF/RIP/RADV/Babel remaining protocol phrases",
    tokens: [
      "hello interval",
      "update interval",
      "next hop ipv6",
      "next hop prefer ipv6",
      "rip ng",
      "mode multicast",
      "mode broadcast",
      "version only",
      "check zero",
      "update time",
      "timeout time",
      "garbage time",
      "retransmit time",
      "show rip interfaces",
      "show rip neighbors",
      "min delay",
      "link mtu",
      "route lifetime",
      "default preference",
      "route preference",
      "prefix linger time",
      "route linger time",
      "pd preferred",
      "sensitive",
      "rfc1583compat",
      "rfc5838",
      "vpn pe",
      "instance",
      "stub cost",
      "summary",
      "networks",
      "stubnet",
      "hidden",
      "transmit delay",
      "dead count",
      "poll",
      "type bcast",
      "type nbma",
      "type pointopoint",
      "type ptp",
      "type ptmp",
      "type pointomultipoint",
      "eligible",
      "ptp address",
      "rx buffer normal",
      "rx buffer large",
      "authentication simple",
      "show ospf interface",
      "show ospf lsadb global",
      "show ospf lsadb area",
      "show ospf lsadb link",
      "show ospf lsadb type",
      "show ospf lsadb lsid",
      "show ospf lsadb self",
      "show ospf lsadb router",
    ],
  },
];

const missing = [];

const invalidPatternFixture = {
  key: "match",
  name: "invalid.regression.bird",
  source: "(",
};
try {
  compilePatterns([invalidPatternFixture]);
  missing.push("Grammar regex validation: invalid regex was silently accepted");
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  for (const expected of [
    invalidPatternFixture.key,
    invalidPatternFixture.name,
    JSON.stringify(invalidPatternFixture.source),
  ]) {
    if (!message.includes(expected)) {
      missing.push(`Grammar regex validation: error omitted ${expected}`);
    }
  }
}

for (const check of checks) {
  for (const token of check.tokens) {
    const isScopeName = token.endsWith(".bird");
    const covered = isScopeName
      ? scopeNames.has(token)
      : literalWords.has(token) || matchesFullPhrase(semanticPatterns, token);

    if (!covered) {
      missing.push(`${check.label}: ${token}`);
    }
  }
}

const phraseChecks = [
  {
    label: "RADV sensitive route lifetime phrase",
    input: "route lifetime 1800 sensitive yes;",
    expected: ["route lifetime", "sensitive"],
  },
  {
    label: "RADV sensitive valid lifetime phrase",
    input: "valid lifetime 3600 sensitive yes;",
    expected: ["valid lifetime", "sensitive"],
  },
  {
    label: "RADV sensitive preferred lifetime phrase",
    input: "preferred lifetime 1800 sensitive yes;",
    expected: ["preferred lifetime", "sensitive"],
  },
];

for (const check of phraseChecks) {
  const matches = [...check.input.matchAll(radvPhraseRegex)].map((match) => match[0].toLowerCase());

  for (const expected of check.expected) {
    if (!matches.includes(expected)) {
      missing.push(`${check.label}: ${expected}`);
    }
  }
}

const bitwisePattern = semanticPatterns.find(
  (pattern) => pattern.name === "keyword.operator.bitwise.bird",
);
const operatorChecks = [
  { input: "&", expected: true },
  { input: "|", expected: true },
  { input: "&&", expected: false },
  { input: "||", expected: false },
];

if (!bitwisePattern) {
  missing.push("BIRD 3.3 bitwise operators: pattern missing");
} else {
  for (const check of operatorChecks) {
    if (bitwisePattern.regex.test(check.input) !== check.expected) {
      missing.push(`BIRD 3.3 bitwise operators: ${check.input}`);
    }
  }
}

const patternByName = (name) =>
  grammarPatterns.find((pattern) => pattern.key === "match" && pattern.name === name);
const matchesEntireInput = (regex, input) => {
  const match = regex.exec(input);
  return match?.index === 0 && match[0].length === input.length;
};

const declarationPattern = patternByName("meta.variable-declaration.bird");
const directSwitch = patternByName("keyword.other.direct.bird");
const includeOrder = grammar.patterns.map(({ include }) => include);
if (
  includeOrder.indexOf("#direct-switches") < 0 ||
  includeOrder.indexOf("#direct-switches") >= includeOrder.indexOf("#variable-declarations")
) {
  missing.push("Direct switches must precede variable declarations");
}
if (!directSwitch) {
  missing.push("Direct protocol switch pattern");
} else {
  const regex = new RegExp(directSwitch.source);
  for (const input of ["host;", "host off;", "prefix on;", "prefix\tfalse ;"]) {
    if (!regex.test(input)) missing.push("Direct switch: " + input);
  }
  for (const input of ["prefix set peers;", "prefix net4;", "prefix ::/0;", "hostname;"]) {
    if (regex.test(input)) missing.push("Unexpected direct switch: " + input);
  }
}
for (const [scope, input] of [
  ["keyword.other.bgp.phrase.bird", "ignore\totc"],
  ["keyword.other.cli-show.phrase.bird", "show radv  interfaces"],
  ["support.variable.route-attribute.bird", "evpn_esi"],
]) {
  const patterns = semanticPatterns.filter(({ name }) => name === scope);
  if (!matchesFullPhrase(patterns, input)) missing.push(scope + ": " + input);
}

if (!declarationPattern) {
  missing.push("Variable declarations: pattern missing");
} else {
  const declarationRegex = new RegExp(declarationPattern.source, "i");
  for (const check of [
    {
      input: "mac address = 02:00:00:00:00:01;",
      expectedType: "mac",
    },
    {
      input: "mac set allowed = [ 02:00:00:00:00:01 ];",
      expectedType: "mac set",
    },
  ]) {
    const match = declarationRegex.exec(check.input);
    if (match?.index !== 0 || match[1]?.toLowerCase() !== check.expectedType) {
      missing.push(`Variable declarations: ${check.input}`);
    }
  }
}

const escapePattern = patternByName("constant.character.escape.bird");
if (!escapePattern) {
  missing.push("String escapes: pattern missing");
} else {
  const escapeRegex = new RegExp(escapePattern.source);
  if (!escapeRegex.test("\\n") || escapeRegex.test(".")) {
    missing.push("String escapes: escaped character matching");
  }
}

const prefixPattern = patternByName("constant.numeric.prefix.bird");
const prefixChecks = ["10.0.0.0/8", "10.0.0.0/8+", "10.0.0.0/8{16,24}", "2001:db8::/32", "::/0"];

if (!prefixPattern) {
  missing.push("Network prefixes: pattern missing");
} else {
  const prefixRegex = new RegExp(prefixPattern.source, "i");
  for (const prefix of prefixChecks) {
    if (!matchesEntireInput(prefixRegex, prefix)) {
      missing.push(`Network prefixes: ${prefix}`);
    }
  }

  const adversarialInput = "01:".repeat(7000);
  const startedAt = performance.now();
  prefixRegex.test(adversarialInput);
  const elapsedMs = performance.now() - startedAt;
  if (elapsedMs > 250) {
    missing.push(`Network prefixes: pathological input took ${elapsedMs.toFixed(1)} ms`);
  }
}

if (missing.length > 0) {
  console.error("Missing grammar coverage:");
  for (const item of missing) {
    console.error(`- ${item}`);
  }
  process.exit(1);
}

console.log(
  `Grammar coverage checks passed (${checks.reduce((sum, check) => sum + check.tokens.length, 0)} tokens, ${phraseChecks.length} phrase checks, ${operatorChecks.length} operator checks, ${prefixChecks.length} prefix checks).`,
);
