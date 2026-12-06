// Single source of the UI's explanatory text: section intros, field helpers and
// attack parameter helpers. Components only read from here, so the group can
// edit wording here without touching any component.
//
// Every statement was checked against the Java core (api/src/main/java/...),
// not against older docs. When the code ignores a parameter, the helper says so.

export interface Help { short: string; long?: string }

export type SectionId = 'ieds' | 'goose' | 'benign' | 'attacks' | 'output';

/** Paragraph at the top of each editor section ("what this section controls in the dataset"), plus optional long. */
export const SECTION_HELP: Record<SectionId, Help> = {
  ieds: {
    short: 'The publishing IEDs: their names, GOOSE control block and retransmission timing.',
    long: 'Each IED is generated in its own process with its own seed and then merged by GOOSE timestamp. With more than one IED the dataset gains an iedId column before the class, so a detector can be trained per publisher or across the substation.',
  },
  goose: {
    short: 'Ethernet and GOOSE header values written into every frame of this IED.',
    long: 'These values are copied unchanged into each row (gocbRef, goID, APPID, MAC addresses, flags). They are constant per IED, so they only help a detector tell IEDs apart; the attacks in ERENO do not alter them.',
  },
  benign: {
    short: 'The legitimate traffic: how many GOOSE messages, when faults happen and which SV simulation feeds them.',
    long: 'Every attack segment is cut from this benign pool, so its size and fault rate bound what the attacks can do. Attacks that act on status changes (inverse replay, oriented grayhole, delayed replay) need faults in the benign traffic to have anything to work on.',
  },
  attacks: {
    short: 'Each attack becomes one labelled segment built from copies of the benign messages.',
    long: 'The attack type decides the label (uc01–uc11) and how frames are copied, altered, dropped or delayed. With several IEDs, choose which IEDs each attack targets; segments of all IEDs are merged by timestamp at the end.',
  },
  output: {
    short: 'File name, seed, format and how segments are assembled and labelled.',
    long: 'The same configuration with the same seed produces the same file, byte for byte, on any machine. Keep the seed when you report results so others can regenerate the dataset.',
  },
};

/** Sub-blocks inside sections. */
export const BLOCK_HELP: Record<'ied.identity' | 'ied.timing' | 'ied.counters' | 'goose.gocb' | 'goose.ethernet' | 'goose.flags' | 'benign.traffic' | 'benign.substation' | 'benign.reactions' | 'benign.sv' | 'output.file' | 'output.segments', Help> = {
  'ied.identity': {
    short: 'Names that identify the IED and its GOOSE control block in every frame.',
  },
  'ied.timing': {
    short: 'Retransmission timing: fast repeats after a change, slow heartbeat when nothing changes.',
    long: 'After a status change the IED repeats the new state starting at minTime and backing off up to maxTime, as IEC 61850-8-1 describes. Between changes it sends a heartbeat every maxTime plus up to 31 ms of simulated network jitter.',
  },
  'ied.counters': {
    short: 'Starting values of the first frame: timestamp, stNum and sqNum.',
    long: 'stNum increases on every status change and sqNum on every retransmission. Replay and injection attacks are mostly visible through jumps or regressions of these counters.',
  },
  'goose.gocb': {
    short: 'GOOSE identity fields: goID and APPID, unique per IED.',
  },
  'goose.ethernet': {
    short: 'Layer-2 header: source and destination MAC, EtherType and VLAN TPID.',
  },
  'goose.flags': {
    short: 'Boolean header flags and the breaker status the IED starts with.',
  },
  'benign.traffic': {
    short: 'How much legitimate GOOSE traffic to simulate and how faults are scheduled.',
  },
  'benign.substation': {
    short: 'Substation-wide timings used by the shared fault schedule, each drawn per fault from [min, max].',
    long: 'These values place each IED reaction in time: protection trip, breaker opening, GOOSE transfer, reclose. They only apply when the fault schedule is shared. The sources next to each value say which numbers are published and which are estimates.',
  },
  'benign.reactions': {
    short: 'What each IED\'s single boolean (cbStatus) stands for during a fault.',
    long: 'Each IED publishes one boolean, so its role picks which signal that boolean represents: a trip, a pickup, a breaker position, a reclose in progress. Roles react in causal order, so a detector can learn the normal sequence across IEDs.',
  },
  'benign.sv': {
    short: 'The electrical simulation that fills the Sampled Values columns of each row.',
    long: 'Each GOOSE row carries a snapshot of SV measurements (IEC 61850-9-2) from the simulation files. The SV strategy decides how many samples are kept per GOOSE message, which drives file size and the cycle-window features.',
  },
  'output.file': {
    short: 'Name, seed and format of the generated dataset file.',
  },
  'output.segments': {
    short: 'How the benign and attack segments are sized, ordered and labelled.',
  },
};

/** Fixed fields. */
export const FIELD_HELP: Record<string, Help> = {
  // --- IED (setupIED) ---------------------------------------------------------
  'ied.iedName': {
    short: 'Unique name of the IED; becomes the iedId column in multi-IED datasets.',
    long: 'Attacks target IEDs by this name, and each IED\'s intermediate files go to a folder named after it. Names must be unique within a run.',
  },
  'ied.gocbRef': {
    short: 'GOOSE control block reference written into every frame, e.g. LD/LLN0$GO$gcblA.',
    long: 'Copied as the gocbRef column. Must be unique per IED in a multi-IED run, as on a real station bus.',
  },
  'ied.datSet': {
    short: 'Data set reference written into every frame, e.g. LD/LLN0$IntLockA.',
  },
  'ied.minTime': {
    short: 'First retransmission interval after a status change, in ms.',
    long: 'GOOSE repeats a new state quickly and then backs off (IEC 61850-8-1). This is the shortest gap in that burst; smaller values make status changes produce denser bursts of frames.',
  },
  'ied.maxTime': {
    short: 'Heartbeat interval when nothing changes, in ms.',
    long: 'Also the upper bound of the retransmission backoff. Together with the number of messages it sets how many seconds the benign traffic covers.',
  },
  'ied.timestamp': {
    short: 'Timestamp of the first frame, in seconds.',
  },
  'ied.stNum': {
    short: 'Initial state number; it grows by one on each status change.',
  },
  'ied.sqNum': {
    short: 'Initial sequence number; it grows by one on each retransmission.',
  },
  'ied.role': {
    short: 'Which protection or control function this IED\'s cbStatus represents in the shared schedule.',
    long: 'Only used when the fault schedule is shared. "Legacy" reproduces the original ERENO IED (new state 6.31 ms after the fault, back 100 ms later). The other roles derive their timing from the SV fault clearing and the substation parameters.',
  },

  // --- GOOSE header (gooseFlow) ----------------------------------------------
  'goose.goID': {
    short: 'GOOSE identifier written into every frame; unique per IED.',
  },
  'goose.gooseAppid': {
    short: 'Application identifier in hex, e.g. 0x00003001; unique per IED.',
  },
  'goose.ethSrc': {
    short: 'Source MAC address of this IED\'s frames.',
    long: 'Written into every row. Must be unique per IED in a multi-IED run. The attacks do not change it, so spoofed frames carry the victim\'s own MAC.',
  },
  'goose.ethDst': {
    short: 'Destination multicast MAC, usually in the 01:0c:cd:01:xx:xx GOOSE range.',
  },
  'goose.ethType': {
    short: 'EtherType of the frame; GOOSE uses 0x88B8.',
  },
  'goose.TPID': {
    short: 'VLAN tag protocol identifier, normally 0x8100.',
  },
  'goose.ndsCom': {
    short: 'Sets the needs-commissioning flag in every frame.',
  },
  'goose.test': {
    short: 'Sets the test flag in every frame.',
  },
  'goose.cbstatus': {
    short: 'Breaker status (cbStatus) the IED reports before the first event.',
  },

  // --- Benign traffic ---------------------------------------------------------
  'benign.numberOfMessages': {
    short: 'Legitimate GOOSE messages generated per IED; the pool every segment is cut from.',
    long: 'Attack segments copy, drop or delay messages from this pool, so it should be at least as large as a segment. In the shared schedule it also sets how many seconds the fault schedule covers.',
  },
  'benign.faultProbability': {
    short: 'Chance, in %, that each second of the shared schedule contains a line fault.',
    long: 'Only the shared schedule reads this value. In the independent (legacy) mode the core uses a fixed 5% chance per heartbeat and ignores this field. Faults never fall in the first 2 s, nor in simulation files whose fault is not cleared.',
  },
  'benign.eventSchedule': {
    short: 'Whether each IED draws its own faults or all IEDs react to one substation schedule.',
    long: 'Independent reproduces the original ERENO output: each IED changes state on its own, unrelated to the SV. Shared draws faults once per run and seed, shows them in the SV only in those seconds, and makes every IED react according to its role, so events are consistent across IEDs and with the measurements.',
  },
  'benign.electricalSources': {
    short: 'Folder of electrical simulation files (res10, res50, res100) that feeds the SV columns.',
    long: 'Each folder holds one set of simulated faults; the docs describe them as one set per fault resistance. The shared schedule also reads these files to find when each fault is cleared.',
  },
  'benign.svStrategy': {
    short: 'How many SV samples are kept per GOOSE message.',
    long: 'Decimated keeps N samples per GOOSE (smaller files). Upstream faithful keeps every sample, 4763 per GOOSE, which makes very large files. In the independent schedule with Decimated, the SV timeline restarts at each simulation file, so long runs reuse the last SV snapshot for most GOOSE rows; the shared schedule does not have this issue.',
  },
  'benign.svSamplesPerGoose': {
    short: 'SV samples kept per GOOSE in Decimated mode; at least 80.',
    long: 'Values below 80 are raised to 80, because the per-GOOSE cycle-window features need a full cycle of samples. Larger values keep more SV detail and grow the intermediate files.',
  },

  // --- Output -----------------------------------------------------------------
  'output.name': {
    short: 'Run name; the file name is this, lower-cased, with other characters turned into "_".',
  },
  'output.randomSeed': {
    short: 'Seed for every random draw; same configuration and seed give the same file.',
    long: 'Each IED gets its own seed derived from this one (the first IED uses it as is), and the shared fault schedule is drawn from it too. Report it with your results so the dataset can be regenerated.',
  },
  'output.format': {
    short: 'CSV, or ARFF for Weka with nominal class and iedId domains in the header.',
  },

  // --- Dataset structure ------------------------------------------------------
  'structure.messagesPerSegment': {
    short: 'Messages requested for each attack segment.',
    long: 'Each attack in the run gets its own segment. Some attacks emit fewer rows than requested (for example masquerade fault skips candidates, grayhole drops them), so the final count per class can differ from this value.',
  },
  'structure.benignMessagesPerSegment': {
    short: 'Size of the benign segment; 0 uses the attack segment size.',
  },
  'structure.includeBenignSegment': {
    short: 'Adds a segment of untouched benign messages labelled normal.',
    long: 'Without it the dataset only contains attack segments. In a multi-IED run every IED must then be targeted by at least one attack, or it would produce nothing.',
  },
  'structure.shuffleSegments': {
    short: 'Shuffles the order of segments before they are merged.',
    long: 'Rows are merged by GOOSE timestamp afterwards, so the row order in the file is decided by timestamps rather than by this flag.',
  },
  'structure.binaryClassification': {
    short: 'Labels rows normal / attack instead of one class per attack.',
    long: 'In multi-class mode every row of an attack segment gets the attack label, including legitimate frames that some attacks pass through (grayhole, oriented grayhole, delayed replay). In binary mode those passed-through frames of delayed replay keep the normal label, because each row keeps the label its creator gave it.',
  },

  // --- Substation parameters (shared schedule) --------------------------------
  'substation.breakerFailureProbability': {
    short: 'Chance that the line breaker fails to open on a given fault.',
    long: 'On breaker failure the line breaker never opens, the breaker-failure and bus roles trip, reclosing is blocked and bus protection stays locked out until the end of the run. The default is oversampled on purpose so the case appears in the data.',
  },
  'substation.tripMs': {
    short: 'Nominal protection trip time, in ms; used only when the breaker fails.',
    long: 'Without breaker failure the trip is computed backwards from the fault clearing seen in the SV, so this value does not apply.',
  },
  'substation.breakerCycles': {
    short: 'Breaker interrupting time, in cycles of 60 Hz.',
  },
  'substation.gooseMs': {
    short: 'GOOSE transfer time between IEDs, in ms.',
  },
  'substation.resetMs': {
    short: 'Delay after the fault clears before trip and start signals drop off, in ms.',
  },
  'substation.bfTimerCycles': {
    short: 'Breaker-failure timer: cycles after the trip before adjacent breakers are tripped.',
  },
  'substation.deadTimeMs': {
    short: 'Reclose dead time after clearing, in ms; drawn once per run.',
  },
  'substation.closeMs': {
    short: 'Breaker closing time after the dead time, in ms; drawn once per run.',
  },
  'substation.jitterMs': {
    short: 'Random spread (±) added to each step of the reaction chain, in ms.',
    long: 'Each link of the chain gets its own jitter, and IEDs that react to a GOOSE add 0 to 2× this value of processing time, so causes always precede effects across IEDs.',
  },

  // --- Role parameters (shared schedule) --------------------------------------
  'reaction.channelMs': {
    short: 'Extra delay of the remote line end relative to the local trip, in ms.',
  },
  'reaction.pickupMs': {
    short: 'Time from fault inception to backup pickup, in ms; always before the primary trip.',
  },
  'reaction.debounceMs': {
    short: 'Delay from breaker opening to the BCU publishing the new position, in ms.',
  },
};

// --- Attacks --------------------------------------------------------------------

type AttackHelp = {
  /** One sentence: what the attacker does on the bus. */
  summary: string;
  /** Optional: what a detector should pick up, 1–3 sentences. */
  long?: string;
  params: Record<string, Help>;
};

const IGNORED = 'Not read by the current generator; changing it has no effect.';

const ttlOverride: Record<string, Help> = {
  ttlOverride: {
    short: 'Optionally rewrites timeAllowedToLive on some attack frames.',
  },
  'ttlOverride.valuesMs': {
    short: 'TTL values, in ms, one of which is picked at random when the override fires.',
  },
  'ttlOverride.prob': {
    short: 'Chance that an attack frame gets one of the TTL values above.',
    long: 'A legitimate IED keeps timeAllowedToLive consistent with its retransmission state, so an out-of-place TTL is a feature a detector can use.',
  },
};

const replayBurst: Record<string, Help> = {
  burst: {
    short: 'Optional run of extra copies sent right after a replayed frame.',
  },
  'burst.prob': {
    short: 'Chance that a replayed frame is followed by a burst of copies.',
  },
  'burst.min': {
    short: 'Fewest extra copies in a burst.',
  },
  'burst.max': {
    short: 'Most extra copies in a burst.',
  },
  'burst.gapMs': {
    short: 'Gap between consecutive frames of a burst, in ms.',
  },
};

const randomReplay: AttackHelp = {
  summary: 'Resends recently captured frames with plausible stNum and sqNum, at the IED\'s usual cadence.',
  long: 'Replayed frames carry old payloads (cbStatus, SV snapshot) that may disagree with the current state. Occasional reordering produces negative time differences between consecutive frames.',
  params: {
    ...replayBurst,
    ...ttlOverride,
    count: { short: IGNORED },
    'count.lambda': { short: IGNORED },
    windowS: {
      short: 'How old a captured frame can be when it is resent, in seconds.',
      long: 'The attacker buffers frames seen on the bus and picks one from this window. Older frames carry stale payloads, which is what a detector should learn to spot. GOOSE (IEC 61850-8-1) has no authentication, so a replayed frame is accepted unless the subscriber checks the counters.',
    },
    delayMs: {
      short: 'Bounds, in ms, on the gap between consecutive replayed frames.',
      long: 'The gap follows the recent legitimate cadence (−30% to +50%) and is clamped to this range. Values whose max is below 10 are read as seconds.',
    },
    reorderProb: {
      short: 'Chance that a replay is placed before the previous one, giving a negative time gap.',
    },
    ethSpoof: { short: IGNORED },
    'ethSpoof.srcProb': { short: IGNORED },
    'ethSpoof.dstProb': { short: IGNORED },
  },
};

const inverseReplay: AttackHelp = {
  summary: 'After a status change, resends frames captured before it, so the old state reappears.',
  long: 'The replayed frames carry the previous cbStatus right after the IED announced a new one. A detector can catch the state flip-back without a matching stNum increase.',
  params: {
    ...replayBurst,
    ...ttlOverride,
    count: { short: IGNORED },
    'count.lambda': { short: IGNORED },
    blockLen: {
      short: 'How many consecutive old frames are replayed after each status change.',
    },
    delayMs: {
      short: 'Attacker latency after the status change, in ms, drawn per replayed frame.',
      long: 'Values whose max is below 10 are read as seconds.',
    },
    'burst.gapMs': {
      short: 'Gap between consecutive frames of a burst, in ms.',
    },
  },
};

const masqueradeFault: AttackHelp = {
  summary: 'Sends forged frames that announce a fault: changed breaker status, new stNum and altered SV values.',
  long: 'The forged frames claim a fault the measurements do not support, or exaggerate one. A detector can compare the GOOSE state with the SV columns and with the expected stNum/sqNum sequence.',
  params: {
    fault: { short: 'How often and with how much delay a forged fault frame is emitted.' },
    'fault.prob': {
      short: 'Chance that each candidate frame is forged and emitted.',
      long: 'Candidates that fail this draw are skipped, not replaced, so the segment holds roughly this fraction of the requested messages.',
    },
    'fault.durationMs': {
      short: 'Delay added to the copied frame\'s timestamp, in ms.',
      long: 'Despite its name, the code uses this range as a timestamp shift, not as the duration of the fake fault.',
    },
    cbStatus: {
      short: 'Breaker status written into forged frames; the field is optional.',
    },
    incrementStNumOnFault: {
      short: 'Increments stNum on forged frames, as a real status change would.',
    },
    sqnumMode: {
      short: '"fast" resets sqNum to 0 on the forged change; any other value adds 1.',
      long: 'Only applies when incrementStNumOnFault is on. A real status change restarts sqNum, so "fast" is the more convincing forgery.',
    },
    ttlMsValues: {
      short: 'timeAllowedToLive values, in ms, one picked at random for each forged frame.',
    },
    analog: { short: 'Perturbation of the analog SV columns carried by forged frames.' },
    'analog.deltaAbs': {
      short: 'Absolute amount added to or subtracted from each analog SV value.',
    },
    trapArea: { short: 'Perturbation of the trapezoidal-area SV columns carried by forged frames.' },
    'trapArea.multiplier': {
      short: 'Factor applied to each trapezoidal-area value.',
    },
    'trapArea.spikeProb': {
      short: 'Chance of an extra spike of ±(value × max multiplier) on each area value.',
    },
  },
};

const masqueradeNormal: AttackHelp = {
  summary: 'During real faults, sends forged status changes that report the breaker as normal.',
  long: 'Uses legitimate fault frames as seeds and publishes a new stNum with normal cbStatus and a full retransmission burst. It is the opposite of masquerade fault: the GOOSE state says normal while the SV shows a fault. This attack runs the legacy generator, so its template parameters are not read.',
  params: {
    normalStatus: { short: IGNORED },
    maintainTiming: { short: IGNORED },
  },
};

const injection: AttackHelp = {
  summary: 'Injects extra frames into the stream, either clones of legitimate frames or synthetic ones.',
  long: 'Cloned injections duplicate existing counters and timestamps; synthetic ones draw stNum, sqNum and TTL from wide ranges. Both break the regular stNum/sqNum progression a detector expects.',
  params: {
    numInjectedMessages: {
      short: 'Upper limit on injected frames; the segment size limits it too.',
    },
    randomSeed: {
      short: 'Separate seed for choosing which frames are cloned.',
      long: 'When present, frame selection uses this seed instead of the run seed, so the same frames are picked whatever the run seed is. Remove the key to tie selection to the run seed.',
    },
    injectionPattern: {
      short: 'random, uniform, burst (3–7 consecutive clones) or synthetic (new frames).',
      long: 'random clones frames anywhere; uniform spreads clones evenly over the benign window; burst clusters them; synthetic builds new GOOSE frames from the ranges below, at random times inside the benign window.',
    },
    stNum: { short: 'stNum range for synthetic frames; ignored by the other patterns.' },
    sqNum: { short: 'sqNum range for synthetic frames; ignored by the other patterns.' },
    cbStatus: { short: 'Breaker status values for synthetic frames; ignored by the other patterns.' },
    'cbStatus.values': { short: 'Breaker status values for synthetic frames, picked at random.' },
    ttlMs: { short: 'timeAllowedToLive range, in ms, for synthetic frames.' },
    confRev: { short: 'Configuration revision range for synthetic frames.' },
  },
};

const highStNum: AttackHelp = {
  summary: 'Injects copies of legitimate frames with an abnormally high stNum.',
  long: 'A subscriber that trusts the highest stNum may then ignore the real IED until its counter catches up. A detector can flag stNum values far above the recent sequence.',
  params: {
    ...ttlOverride,
    count: { short: IGNORED },
    'count.lambda': { short: IGNORED },
    jump: {
      short: 'Range of the stNum written into injected frames.',
      long: 'The code sets stNum to a value drawn from this range; it does not add it to the current stNum.',
    },
    sqnumResetProb: {
      short: 'Chance of resetting sqNum to 0, as a real status change would.',
    },
    sqNumDelta: {
      short: 'Amount added to sqNum when it is not reset.',
    },
    randomizeTimestamp: {
      short: 'Places injected frames at random times across the benign window.',
    },
    padBytes: { short: IGNORED },
  },
};

const flooding: AttackHelp = {
  summary: 'Sends bursts of frames with a new stNum on every frame, flooding subscribers with status changes.',
  long: 'Each burst starts from a random legitimate frame. A detector can pick up the very high rate of stNum increments and the fixed, short TTL.',
  params: {
    burst: { short: 'Range of frames per flood burst.' },
    gapMs: {
      short: 'Spacing between frames in a burst; the code reads these numbers as seconds.',
      long: 'With the template values 0.05–0.5, frames are 50–500 ms apart, not 0.05–0.5 ms.',
    },
    stnumEveryPacket: {
      short: 'Increments stNum on every flood frame.',
    },
    sqnumStrideValues: {
      short: 'sqNum step between frames, one value picked per burst.',
    },
    ttlMs: {
      short: 'timeAllowedToLive written into every flood frame, in ms.',
    },
    ethSrcSpoofProb: { short: IGNORED },
  },
};

const grayhole: AttackHelp = {
  summary: 'Drops part of the IED\'s frames on the way to subscribers and forwards the rest unchanged.',
  long: 'Every forwarded frame is a legitimate copy, so the only evidence is missing frames: gaps in sqNum and longer time differences between consecutive frames.',
  params: {
    dropRate: {
      short: 'Base drop probability, drawn once per segment from this range.',
    },
    burstDropProb: {
      short: 'Chance, per frame, of starting a run of consecutive drops.',
    },
    burstDropLen: {
      short: 'Number of consecutive frames dropped in a drop run.',
    },
    protectStatusChanges: {
      short: 'Treats frames that change cbStatus separately, using statusChangeDropProb.',
    },
    statusChangeDropProb: {
      short: 'Drop chance for status-change frames; only read when protectStatusChanges is on.',
    },
    extraDelayMs: { short: IGNORED },
    delayBurstProb: { short: IGNORED },
    delayBurstLen: { short: IGNORED },
  },
};

const orientedGrayhole: AttackHelp = {
  summary: 'Drops the frames that follow a status change, so subscribers miss or learn late about the event.',
  long: 'Only the retransmission burst after an stNum change is attacked. A detector should look for incomplete bursts: an stNum increase followed by missing low sqNum values. It needs faults in the benign traffic; without them nothing is dropped.',
  params: {
    approach: {
      short: 'RANDOMIC_MESSAGE drops frames one by one; the BURST options drop the whole window.',
      long: 'RANDOMIC_MESSAGE: each frame in the window is dropped with discardProb. RANDOMIC_BURST: the whole window is dropped with discardProb. DETERMINISTIC_BURST: the whole window is always dropped.',
    },
    discardProb: {
      short: 'Drop probability used by the two random approaches.',
    },
    burstLen: {
      short: 'Frames after each status change that the attack acts on, starting at the changed frame.',
    },
  },
};

const delayedReplayParams: Record<string, Help> = {
  burstInterval: {
    short: 'Non-fault frames that must pass after an attack before the next fault can be captured.',
    long: 'Counted in messages with cbStatus 0, not in milliseconds.',
  },
  burstMax: {
    short: 'Most frames captured from one fault run.',
  },
  selectionProb: { short: 'Chance that an eligible fault run is attacked.' },
  'selectionProb.value': { short: 'Chance that an eligible fault run is attacked.' },
  networkDelayMs: {
    short: 'Delay added to each captured frame before it is released, in ms.',
  },
  shiftSendTimestamp: {
    short: 'Also moves the send timestamp; when off, only the receive time is delayed.',
    long: 'With it off, the frame keeps its original timestamp and only the arrival time grows, which shows up as a larger delay column.',
  },
  orderBy: {
    short: '"received" or "send": the time used to order the attack segment.',
  },
  replaceWithFake: {
    short: 'Fills each captured frame\'s on-time slot with an identical cover frame.',
    long: 'Without it, the captured frame simply goes missing until the delayed copy arrives. With it, the on-time stream looks complete and only the late duplicate gives the attack away. Cover frames are labelled as attack.',
  },
};

const delayedReplay: AttackHelp = {
  summary: 'Holds back frames of a fault (cbStatus 1) and delivers them late; the rest of the stream passes through.',
  long: 'Only fault runs are attacked, so the benign traffic must contain faults. A detector should spot fault frames arriving tens to hundreds of ms late, or duplicated.',
  params: delayedReplayParams,
};

const delayedReplayBatchDump: AttackHelp = {
  summary: 'Holds back fault frames and dumps all of them back-to-back after the last captured frame.',
  long: 'The delayed copies arrive as one dense burst, which differs from the IED\'s retransmission backoff.',
  params: {
    ...delayedReplayParams,
    orderBy: { short: 'Not read by this variant.' },
    microGapMs: {
      short: 'Gap between consecutive frames of the dump, in ms.',
    },
  },
};

const delayedReplayBackoff: AttackHelp = {
  summary: 'Holds back fault frames, then releases them and the queued legitimate frames at an accelerated rate.',
  long: 'From the first delayed arrival on, every frame is re-timed at a faster cadence than the IED\'s own, which a detector can see in the time differences.',
  params: {
    ...delayedReplayParams,
    orderBy: { short: 'Not read by this variant.' },
    rateMultiplier: {
      short: 'How much faster than the median legitimate interval the flush is sent.',
    },
  },
};

const delayedReplayDoubleDrop: AttackHelp = {
  summary: 'Holds back fault frames and later writes them over the next legitimate frames, losing those too.',
  long: 'Each replay costs two frames: the captured one and the legitimate one it replaces. A detector sees missing frames plus late fault frames.',
  params: {
    ...delayedReplayParams,
    orderBy: { short: 'Not read by this variant.' },
  },
};

const programmable: AttackHelp = {
  summary: 'Applies your own rules to copies of legitimate frames: change fields, drop or duplicate them.',
  long: 'Use it for behaviours outside the catalogue. Rules are applied in key order; conditions are checked on the original frame, mutations chain. Delays and reordering are written as add on timestamp, because rows are sorted by timestamp at the end.',
  params: {
    rules: {
      short: 'Rule slots (r0, r1, ...), applied in key order to every copied frame.',
    },
    'rules.*': {
      short: 'One rule: operation, field, value, how often it fires and on which frames.',
    },
    'rules.*.op': {
      short: 'set, add or scale a field; drop the frame; or duplicate it.',
      long: 'On the time fields (t, timestamp) only add is allowed: a positive value delays the frame, a negative one moves it earlier. An unknown operation stops the run with an error.',
    },
    'rules.*.field': {
      short: 'Field to change: cbStatus, stNum, sqNum, gooseTimeAllowedtoLive, confRev, t or timestamp.',
    },
    'rules.*.value': {
      short: 'Operand of the operation; for duplicate, the number of extra copies (1–10).',
      long: 't and timestamp are in seconds, so 10 ms is 0.01.',
    },
    'rules.*.fraction': {
      short: 'Probability, from 0 to 1, that the rule fires on a matching frame.',
    },
    'rules.*.when': {
      short: 'Condition on the original frame; cmp "always" matches every frame.',
    },
    'rules.*.when.field': {
      short: 'Field the condition reads.',
    },
    'rules.*.when.cmp': {
      short: 'always, eq, ne, gt, lt, gte or lte.',
    },
    'rules.*.when.value': {
      short: 'Value the field is compared with.',
    },
  },
};

/** Per attack type (the template's attackType value). Aliases share the same object. */
export const ATTACK_HELP: Record<string, AttackHelp> = {
  random_replay: randomReplay,
  inverse_replay: inverseReplay,
  masquerade_fault: masqueradeFault,
  masquerade_normal: masqueradeNormal,
  injection,
  random_injection: injection,
  high_stnum_injection: highStNum,
  flooding,
  high_rate_stnum_injection: flooding,
  grayhole,
  greyhole: grayhole,
  oriented_grayhole: orientedGrayhole,
  oriented_greyhole: orientedGrayhole,
  delayed_replay: delayedReplay,
  delayed_replay_batch_dump: delayedReplayBatchDump,
  delayed_replay_backoff: delayedReplayBackoff,
  delayed_replay_double_drop: delayedReplayDoubleDrop,
  programmable,
};

/** Fallback by dot path for parameters shared by many attacks. */
export const COMMON_PARAM_HELP: Record<string, Help> = {
  ...replayBurst,
  ...ttlOverride,
  count: { short: IGNORED },
  'count.lambda': { short: IGNORED },
  delayMs: {
    short: 'Attacker latency range, in ms.',
    long: 'Values whose max is below 10 are read as seconds.',
  },
  ttlMs: { short: 'timeAllowedToLive written into attack frames, in ms.' },
};

// --- Lookup helpers ----------------------------------------------------------------

export function fieldHelp(id: string): Help | undefined {
  return FIELD_HELP[id];
}

/** rules.r0.when.cmp -> rules.*.when.cmp (programmable slots have free names). */
function slotPath(path: string): string {
  return path.replace(/^rules\.[^.]+/, 'rules.*');
}

export function attackParamHelp(attackType: string, path: string): Help | undefined {
  const own = ATTACK_HELP[attackType.toLowerCase()]?.params;
  if (own) {
    const hit = own[path] ?? (path.startsWith('rules.') ? own[slotPath(path)] : undefined);
    if (hit) return hit;
  }
  return COMMON_PARAM_HELP[path];
}
