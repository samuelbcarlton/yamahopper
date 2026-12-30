import type { SourceId } from "./sources";

export const ids = [
  "frame",
  "controls",
  "lamp",
  "fork",
  "front",
  "power",
  "exhaust",
  "rear",
  "rack",
] as const;
export type AssemblyId = (typeof ids)[number];
export type Topic = [title: string, observation: string, check: string];
export type Assembly = {
  title: string;
  image: string;
  purpose: string;
  relation: string;
  model: string;
  caution: string;
  topics: Topic[];
  related: AssemblyId[];
  service: string;
  early: string;
  catalog: string;
  sources: SourceId[];
  aliases: string;
};

export const assemblies: Record<AssemblyId, Assembly> = {
  frame: {
    title: "Frame & seat",
    image: "seat",
    purpose:
      "The blue frame tube links the steering head to the engine and rear suspension. The saddle sits above it on a hinged base.",
    relation:
      "A rubber damper cushions the seat against its support. The carrier behind the saddle has separate braces.",
    model: "The seat base and concealed mounts are approximate.",
    caution:
      "Suspected frame or stand damage needs qualified inspection before the bike carries weight.",
    topics: [
      [
        "Locate the seat hinge",
        "The seat drawing identifies the vinyl cover, hinge and rubber damper separately.",
        "Compare the hinge and damper with the drawing. Note any gap under the seat base.",
      ],
      [
        "Inspect the frame and stand",
        "Lifted paint around a joint can hide damage to the metal beneath it. A photo alone can’t establish whether the frame is sound.",
        "Look for shifted brackets, cracks or corrosion where the stand meets the frame.",
      ],
    ],
    related: ["fork", "rack"],
    service:
      "Check the model identification first. The chassis section covers steering and suspension connections. I haven’t verified a separate seat chapter.",
    early: "9, component locations · 30, fittings",
    catalog: "Frame, Seat and Stand/Footrest",
    sources: ["seat", "trim", "restore", "diary", "archive"],
    aliases: "saddle rust upholstery mount hinge fastener chassis loose",
  },
  controls: {
    title: "Handlebars",
    image: "dial",
    purpose:
      "The handlebars turn the fork and carry the throttle, brake levers, switches and speedometer.",
    relation:
      "The control cables run past the steering head alongside the wiring harness. The speedometer cable connects to a gear at the front wheel.",
    model: "Cable routing is approximate. Confirm which brake each lever operates on your bike.",
    caution:
      "A sticking throttle or unreliable brake control needs qualified inspection before riding.",
    topics: [
      [
        "Trace the throttle cable",
        "A throttle that sticks or returns slowly is a safety concern. Note whether the bars were turned when it happened. Don’t try to reproduce the problem on the road.",
        "Look for tight bends, exposed strands or damage to the outer casing near the grip and steering head.",
      ],
      [
        "Identify the brake and speedometer cables",
        "The brake and speedometer cables run close together at the front of the bike. The Front Wheel drawing labels the speedometer drive as the meter gear.",
        "Match the visible cable ends to the levers, speedometer and front hub.",
      ],
    ],
    related: ["front", "power", "lamp"],
    service:
      "The chassis section covers cable care, the throttle and cable junctions. The appendix covers routing.",
    early: "9–12, controls and indicators · 17, throttle · 31, cables",
    catalog: "Handlebar - Cable, Handle Switch-Lever and Meter",
    sources: ["bars", "cables", "diary", "front"],
    aliases: "mirror grip speedometer dash meter sticky stuck choke accelerator switch brake cable",
  },
  lamp: {
    title: "Headlight & rack",
    image: "lamp",
    purpose: "The headlight sits below the front carrier, between the two amber turn signals.",
    relation:
      "The handlebar switches control the lights. The wiring diagram shows the dash indicator separately from the front and rear signals.",
    model: "The lamp mounts and wiring routes are approximate.",
    caution:
      "Verify working lights and signals before riding. A bulb that looks intact can still have an electrical fault.",
    topics: [
      [
        "Inspect the headlight mount",
        "The lens sits in the headlight housing. The mounts hold the housing in place below the rack.",
        "Look for cracks or shifted mounts. Note any visible lamp markings and which beam was affected.",
      ],
      [
        "Check the turn signals",
        "The wiring diagram shows the front and rear lamps on each side.",
        "Note which signals were out and whether the dash indicator changed. Match the affected lamps to the diagram.",
      ],
    ],
    related: ["controls", "rack"],
    service:
      "Periodic electrical checks cover beam aim. The electrical chapter separates lighting and signal circuits.",
    early: "9, front rack · 12, indicators · 17, lamps",
    catalog: "Headlight and Turnsignal",
    sources: ["lights", "beam", "wiring", "cables"],
    aliases:
      "high low beam bulb electricity electrical blinker flashers blink signal dim dark light switch fuse",
  },
  fork: {
    title: "Fork & fender",
    image: "fork",
    purpose:
      "The fork holds the front axle and turns with the handlebars. Its sliding tubes let the wheel travel over bumps.",
    relation:
      "Steering bearings let the fork pivot in the frame. The fender and its supporting braces move with the fork.",
    model: "The model doesn’t show suspension travel or measured tire clearance.",
    caution:
      "Stop riding if steering binds, feels loose or the fender contacts the tire. Have the steering and front end professionally inspected.",
    topics: [
      [
        "Locate steering components",
        "The bars pivot at the steering head while the fork tubes slide over bumps.",
        "Look for misalignment. If you felt a knock or resistance, record whether it happened in a turn or over a bump.",
      ],
      [
        "Check for fender rub",
        "Scrapes inside the fender or on its braces can indicate where the tire has made contact.",
        "Compare the gaps on both sides of the tire. Look for bent braces and fresh scuffs.",
      ],
    ],
    related: ["front", "controls", "frame"],
    service:
      "See the front fork and steering head chapters under chassis, and the periodic checks for steering and suspension.",
    early: "9, fork location · 30–31, suspension and steering",
    catalog: "Front Fork and Fender",
    sources: ["fork", "steering", "telescopic", "restore"],
    aliases:
      "shock spring bent wobble play binding knock mudguard suspension rubbing steering neck",
  },
  front: {
    title: "Front wheel",
    image: "hub",
    purpose:
      "Spokes connect the rim to the hub, which turns on bearings around the axle. Brake shoes press against the inside of the drum to slow the wheel.",
    relation:
      "The fork supports the axle. The speedometer drive at the hub connects to the instrument on the handlebars.",
    model: "Spoke spacing and tread are approximate. Brake wear can’t be assessed from the model.",
    caution:
      "Do not ride with suspected brake, tire, rim or spoke damage. Have the wheel and brake checked by a qualified technician.",
    topics: [
      [
        "Inspect the rim and spokes",
        "Use the valve as a reference point so you can find the same spot on the wheel again.",
        "Note any damaged or missing spokes, rim dents or uneven tread and their position relative to the valve.",
      ],
      [
        "Trace the front brake",
        "The cable moves an arm outside the hub. The Front Wheel drawing shows the shoes, spring and plate inside.",
        "Trace the visible cable to the brake arm. Note any damage and when scraping, grabbing or weak braking first occurred.",
      ],
    ],
    related: ["fork", "controls", "rear"],
    service:
      "The front wheel section under chassis covers the axle, bearings, brake shoes and drum.",
    early: "17–18, controls and tires · 30–31, wheels and bearings",
    catalog: "Front Wheel",
    sources: ["front", "wheel", "spokes", "shoes"],
    aliases:
      "flat tyre pressure puncture inner tube valve rim hub axle tire drag stopping squeal squeak worn brakes",
  },
  power: {
    title: "Engine & drive",
    image: "drive",
    purpose:
      "The two-stroke engine turns an enclosed shaft through an automatic clutch. Gears at the rear hub transfer that rotation to the wheel.",
    relation:
      "The carburetor mixes fuel with air from the air cleaner. The cooling fins release heat, and the drive housing extends back beneath the suspension spring.",
    model:
      "I used several QT50 references to model the drive housing. The internal gears aren’t modeled.",
    caution:
      "If fuel is leaking, keep the engine off and keep ignition sources away. Get qualified help before restarting.",
    topics: [
      [
        "Identify the fuel and air paths",
        "Fuel from the tank and filtered air meet at the carburetor. Trouble starting can have several causes, even when the engine runs briefly.",
        "Identify the air cleaner, tank and visible fuel line. Note any signs of leakage and whether the engine was warm or cold.",
      ],
      [
        "Identify the two oil systems",
        "The two-stroke oil supply and the transmission have separate lubrication requirements.",
        "Find the oil tank, pump and drive housing in the drawings. Record where you saw residue or which warning light came on.",
      ],
    ],
    related: ["rear", "exhaust", "controls"],
    service:
      "Periodic engine inspection covers the carburetor, air cleaner, oil pump and transmission oil. Chassis covers shaft drive.",
    early: "30, engine topics · 31, transmission and gears",
    catalog: "Drive Shaft, Carburetor, Oil Pump and Swing Arm-Suspension",
    sources: ["shaft", "carb", "pinion", "fuel", "motor", "cooling", "build", "early", "story"],
    aliases:
      "gearbox autolube spark plug fuel petcock gas tank filter stall no start won't start choke leak mix suspension shock spring final drive shaft pinion crankcase kick starter",
  },
  exhaust: {
    title: "Exhaust",
    image: "shield",
    purpose:
      "The exhaust pipe carries gases from the cylinder to the muffler. A slotted shield covers the muffler.",
    relation:
      "A gasket seals the pipe at the cylinder. The opposite end runs close to the rear wheel and its hardware.",
    model: "The shield is based on my bike. Internal baffles and mounting clearances aren’t shown.",
    caution:
      "Let the exhaust cool completely. Resolve loose mounts or contact with the tire before riding.",
    topics: [
      [
        "Inspect shield mounts",
        "A loose shield can leave contact marks around its supports. Note a metallic rattle separately from a change in exhaust sound.",
        "With the exhaust cold, look for shifted supports, missing fasteners or signs of contact with the wheel.",
      ],
      [
        "Locate the exhaust joint",
        "The parts drawing lists the pipe and its gasket separately. Residue alone can’t confirm a leak at the joint.",
        "Once the pipe is cold, locate the joint at the cylinder and note any visible residue or damage.",
      ],
    ],
    related: ["power", "rear"],
    service:
      "Engine overhaul lists the exhaust under engine removal. Confirm the actual pipe and hardware before using that section.",
    early: "9, muffler location · 30, exhaust system",
    catalog: "Exhaust and Cylinder",
    sources: ["pipe", "service", "motor", "profile"],
    aliases:
      "muffler silencer heat header gas noise louder loud smoke soot carbon hot shield vibration rattle",
  },
  rear: {
    title: "Rear wheel",
    image: "rearhub",
    purpose:
      "The shaft drive turns the rear hub. Spokes carry that rotation to the rim, and a drum brake slows the wheel.",
    relation:
      "The brake arm sits near the end of the drive housing. The spring above it belongs to the rear suspension.",
    model:
      "The model shows the outside of the hub. It can’t establish tire fit or brake condition.",
    caution:
      "Keep the bike parked if there is air loss, wheel damage or unreliable braking. Have the wheel and brake professionally checked before use.",
    topics: [
      [
        "Read the tire markings and inspect the valve",
        "The sidewall identifies the installed tire. On a tube-type wheel the valve belongs to the inner tube, which holds the air.",
        "Record the sidewall markings and any damage around the rim or valve. Confirm the tube type separately.",
      ],
      [
        "Trace the rear brake",
        "The cable moves the brake arm at the hub. The shoes press against the inside of the drum. Lever feel alone can’t tell you how well the brake works.",
        "Locate the cable end and arm on the Rear Wheel drawing. Note visible damage, changes in lever feel or reduced braking.",
      ],
    ],
    related: ["power", "controls", "exhaust"],
    service:
      "The rear wheel section covers brake shoe wear and inspection of the drum and plate. Shaft drive has its own entry.",
    early: "15–18, lever and tires · 30–31, wheel and brake topics",
    catalog: "Rear Wheel and Drive Shaft",
    sources: ["rear", "tire", "shoes", "spokes", "shaft", "pinion"],
    aliases:
      "tube puncture flat tyre pressure air loss valve patch leak spoke bearing tire worn slow stop drag weak braking brake shoes",
  },
  rack: {
    title: "Rear carrier",
    image: "rack",
    purpose:
      "The rear carrier sits behind the saddle. Diagonal stays brace the platform above the rear wheel.",
    relation:
      "The lights below the rack help other drivers see the bike and tell when you’re braking.",
    model:
      "The underside and lamp bracket are approximate. Confirm the load rating for the installed carrier.",
    caution:
      "Resolve loose hardware, wheel interference or a faulty stop lamp before riding. Confirm the carrier rating before loading it.",
    topics: [
      [
        "Inspect carrier mounts",
        "A bent stay or missing fastener can change the rack’s position over the tire.",
        "Follow both stays to their mounts. Check for missing hardware and signs of contact with the tire.",
      ],
      [
        "Check the rear lights",
        "The electrical section shows the wiring and switches for the running light, brake light and turn signals.",
        "Note which light was affected. Compare the visible lens, bracket and wiring with the diagram.",
      ],
    ],
    related: ["lamp", "frame", "rear"],
    service:
      "Use the lighting and signal section and wiring appendix for the lamp. A carrier-specific load or service section is unconfirmed.",
    early: "17, lights · 30, fittings and signals",
    catalog: "Taillight, Turnsignal and Frame",
    sources: ["tail", "cables", "tour", "profile", "wiring"],
    aliases:
      "luggage cargo rack stoplight taillight bulb license plate bracket loose broken brake light wire",
  },
};
export const isAssembly = (key: string): key is AssemblyId => ids.some((id) => id === key);
