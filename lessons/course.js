// Course content.
// Licensed under the Apache License, Version 2.0.
//
// Exercise fields:
//   id          stable id; progress is stored against it, so never rename one
//               (some early ids still carry their first drilling-themed names)
//   title       short name shown in the list
//   concepts    tags the adaptive pacing (step 2) will use, e.g. ["print", "strings"]
//   difficulty  1 (easiest) to 5
//   intro       HTML shown above the editor
//   starter     code the editor starts with (it must NOT pass the checks)
//   stdin       optional text fed to input(), one line per input() call
//   files       optional { "name.txt": "contents" } written to the working folder before each run
//   hints       shown one at a time when the learner asks
//   solution    a working answer (the tests check that it passes)
//   checks      Python snippets run after the learner's code. Each one gets
//               `output` (everything printed), `lines` (output split into lines),
//               `ns` (the learner's variables), `code` (their source code),
//               `rerun(src, files=None)` (run code again, returns what it printed)
//               and `re`. Use `assert` with a friendly message to say what is missing.
//
// WITS here means the Water Industry Telemetry Standard (WITS-DNP3), used between
// SCADA master stations and outstations (RTUs) such as the Brodersen RTU32M.
// All site names, point lists, profiles and logs below are made-up practice data
// in a simplified format. They are not official WITS, utility or vendor files.

/** A "Why these symbols?" box. rows: [[symbol, explanation], ...] (HTML allowed). */
function why(rows) {
  const items = rows.map(([sym, text]) => `<li><code>${sym}</code> ${text}</li>`).join("");
  return `<div class="why"><strong>Why these symbols?</strong><ul>${items}</ul></div>`;
}

/** Shows a practice file's contents safely inside the intro. */
function showFile(text) {
  return `<pre>${text.trim().replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</pre>`;
}

const PRACTICE_NOTE = `<p class="muted">This is made-up practice data in a simplified layout, not an official WITS, utility or vendor file.</p>`;

const SAMPLE_LEVELS = "2.35\n2.41\n2.62\n2.48\n";

const SAMPLE_POINTS = `type,index,name,units
AI,0,Wet well level,m
AI,1,Outlet flow,l/s
AI,2,Battery voltage,V
BI,0,Pump 1 running,
BI,1,Pump 2 running,
BI,2,Mains fail,
BO,0,Pump 1 start,
CTR,0,Pump 1 starts,
`;

const SAMPLE_PROFILE = `<?xml version="1.0"?>
<deviceProfile>
  <device name="Practice RTU" firmware="2.4.1"/>
  <analogInputs>
    <point index="0" name="Wet well level" units="m"/>
    <point index="1" name="Outlet flow" units="l/s"/>
  </analogInputs>
  <binaryInputs>
    <point index="0" name="Pump 1 running"/>
  </binaryInputs>
</deviceProfile>
`;

const OTHER_PROFILE = `<?xml version="1.0"?>
<deviceProfile>
  <device name="Other RTU" firmware="3.0.0"/>
  <analogInputs>
    <point index="0" name="Reservoir level" units="m"/>
    <point index="1" name="Chlorine" units="mg/l"/>
    <point index="2" name="Inlet flow" units="l/s"/>
  </analogInputs>
</deviceProfile>
`;

const SAMPLE_EVENTS = `time,point,value,flag
2026-12-01 06:00:00,AI0,2.35,ONLINE
2026-12-01 06:05:00,AI1,43.2,ONLINE
2026-12-01 06:10:00,AI1,0.0,COMM_LOST
2026-12-01 06:15:00,BI2,1,ONLINE
2026-12-01 06:20:00,BI0,0,COMM_LOST
2026-12-01 06:25:00,AI1,42.8,ONLINE
`;

export const course = {
  id: "wits-python-academy",
  title: "WITS Python Academy",
  modules: [
    // ------------------------------------------------------------------
    {
      id: "m01-first-steps",
      title: "1. First steps",
      exercises: [
        {
          id: "m01-e01-hello-rig",
          title: "Say hello to the outstation",
          concepts: ["print", "strings"],
          difficulty: 1,
          intro: `
            <p><code>print()</code> shows text on the screen. Text goes inside quotes, like <code>"this"</code>.</p>
            <pre>print("Good morning")</pre>
            ${why([
              ["print", "is the name of a command (Python calls it a <em>function</em>). It tells Python what to do."],
              ["( )", "round brackets come straight after a command's name and hold what you give it. <code>print(…)</code> means \"print this\". Without them Python just looks at the command and doesn't run it."],
              ['" "', "quotes mark the start and end of text (a <em>string</em>). Without them Python thinks the words are names of things it should already know, and gives an error."],
            ])}
            <p><strong>Your task:</strong> make the program print exactly <code>Hello, outstation!</code></p>
            <p>Press <strong>Run</strong> to try it, then <strong>Check</strong> to see if you got it.</p>`,
          starter: `# Lines starting with # are notes for humans. Python ignores them.\n# Change the text inside the quotes:\nprint("Hello, world!")\n`,
          hints: [
            "Only the text inside the quotes needs to change.",
            "Watch the details: a capital H, a comma after Hello, and an exclamation mark at the end.",
            'The whole line is: print("Hello, outstation!")',
          ],
          solution: `print("Hello, outstation!")\n`,
          checks: [
            `assert output.strip() != "", "Nothing was printed yet. Use print( ) to show some text."`,
            `assert "Hello, outstation!" in lines, "Close! The output should be exactly: Hello, outstation!  Check capitals, the comma and the exclamation mark."`,
          ],
        },
        {
          id: "m01-e02-bit-depth",
          title: "Store a wet well level",
          concepts: ["variables", "numbers", "print"],
          difficulty: 1,
          intro: `
            <p>A <strong>variable</strong> is a name that holds a value. Telemetry software keeps readings like levels and flows in variables.</p>
            <pre>outlet_flow = 43.2
print("Outlet flow:", outlet_flow, "l/s")</pre>
            <p>That prints <code>Outlet flow: 43.2 l/s</code>. Numbers do <em>not</em> go in quotes.</p>
            ${why([
              ["=", "means \"store the value on the right in the name on the left\". It is not \"equals\" like in maths; read it as \"becomes\"."],
              ["_", "the underscore joins words in a name, because names can't have spaces. <code>outlet flow</code> would be two names; <code>outlet_flow</code> is one."],
              [",", "inside <code>print( )</code>, commas separate the different things to show. Python puts a space between each one for you."],
              ["43.2", "a number has no quotes. With quotes, <code>\"43.2\"</code> would be text that just looks like a number, and you couldn't do maths with it."],
            ])}
            <p><strong>Your task:</strong></p>
            <ol>
              <li>Make a variable called <code>well_level</code> that holds the number <code>2.35</code></li>
              <li>Print <code>Wet well level: 2.35 m</code> using that variable</li>
            </ol>`,
          starter: `# Make your variable on the next line\n\n# Then print it with a label and units\n`,
          hints: [
            "A variable is made with a name, an equals sign, then the value: name = value",
            "Write well_level = 2.35 (no quotes, because it is a number).",
            'print can show several things separated by commas: print("Wet well level:", well_level, "m")',
          ],
          solution: `well_level = 2.35\nprint("Wet well level:", well_level, "m")\n`,
          checks: [
            `assert "well_level" in ns, "I can't find a variable called well_level. Check the spelling, including the underscore."`,
            `assert not isinstance(ns["well_level"], str), "well_level holds text. Remove the quotes so it holds a number."`,
            `assert ns["well_level"] == 2.35, f"well_level is {ns['well_level']!r}, but it should be 2.35"`,
            `assert "Wet well level: 2.35 m" in lines, "well_level is right! Now print exactly: Wet well level: 2.35 m"`,
          ],
        },
        {
          id: "m01-e03-feet-to-metres",
          title: "Convert a flow reading",
          concepts: ["numbers", "arithmetic", "round"],
          difficulty: 1,
          intro: `
            <p>Python is a calculator. It uses <code>+</code> add, <code>-</code> subtract, <code>*</code> multiply and <code>/</code> divide.</p>
            <pre>level_mm = 2350
level_m = level_mm / 1000
print(round(level_m, 2))</pre>
            <p>That prints <code>2.35</code>.</p>
            ${why([
              ["*", "is multiply and <code>/</code> is divide. Keyboards have no × or ÷ signs, so programming uses these."],
              [".", "in a number, the dot is the decimal point. Python always uses a dot, never a comma, for decimals."],
              ["round(x, 2)", "<code>round</code> is another command. Its brackets hold two things, split by a comma: the number, and how many decimal places to keep."],
              ["( ( ) )", "brackets inside brackets are worked out from the inside first, just like in maths."],
            ])}
            <p><strong>Your task:</strong> the outlet flow is <code>42.5</code> litres per second. Work out <code>flow_m3h</code> in cubic metres per hour (multiply by 3.6) and print it rounded to 1 decimal place. It should print <code>153.0</code></p>`,
          starter: `flow_ls = 42.5\nflow_m3h = ___\nprint(round(flow_m3h, 1))\n`,
          hints: [
            "Replace ___ with a sum that uses flow_ls.",
            "To turn litres per second into cubic metres per hour, multiply by 3.6.",
            "flow_m3h = flow_ls * 3.6",
          ],
          solution: `flow_ls = 42.5\nflow_m3h = flow_ls * 3.6\nprint(round(flow_m3h, 1))\n`,
          checks: [
            `assert "flow_m3h" in ns, "Keep the variable called flow_m3h."`,
            `assert isinstance(ns["flow_m3h"], (int, float)) and abs(ns["flow_m3h"] - 153.0) < 0.001, "flow_m3h isn't right yet. It should be flow_ls multiplied by 3.6."`,
            `assert "153.0" in lines, "The number is right! Now print it with round(flow_m3h, 1)."`,
          ],
        },
        {
          id: "m01-e04-fstrings",
          title: "Build a status message",
          concepts: ["strings", "f-strings", "variables"],
          difficulty: 2,
          intro: `
            <p>An <strong>f-string</strong> lets you drop variables straight into text. Put an <code>f</code> before the opening quote and the variable name in curly brackets.</p>
            <pre>site = "Reservoir 3"
pumps = 2
print(f"{site} has {pumps} pumps")</pre>
            <p>That prints <code>Reservoir 3 has 2 pumps</code>.</p>
            ${why([
              ['f"…"', "the <code>f</code> stands for <em>formatted</em>. It tells Python to look inside the text for curly brackets and fill them in."],
              ["{ }", "curly brackets mark a gap to fill. Whatever variable name is inside gets swapped for its value."],
              ['"Reservoir 3"', "this value is text, so it needs quotes. <code>pumps = 2</code> is a number, so it doesn't."],
            ])}
            <p><strong>Your task:</strong> using the two variables and an f-string, print exactly <code>Site PS-104 level is 2.35 m</code></p>`,
          starter: `site = "PS-104"\nlevel = 2.35\n\n# This prints the names, not the values. Fix it with an f-string:\nprint("Site site level is level m")\n`,
          hints: [
            "Put the letter f right before the opening quote.",
            "Wrap each variable name in curly brackets: {site}",
            'print(f"Site {site} level is {level} m")',
          ],
          solution: `site = "PS-104"\nlevel = 2.35\nprint(f"Site {site} level is {level} m")\n`,
          checks: [
            `assert "Site PS-104 level is 2.35 m" in lines, "Not yet. The output should be: Site PS-104 level is 2.35 m"`,
            `assert "{" in code, "That's the right text, but use an f-string with {site} and {level} so it updates when the values change."`,
          ],
        },
        {
          id: "m01-e05-input",
          title: "Ask the user a question",
          concepts: ["input", "strings", "variables"],
          difficulty: 2,
          stdin: "PS-104",
          intro: `
            <p><code>input()</code> pauses, asks the user to type something, and gives you back what they typed as text.</p>
            <pre>engineer = input("Your name? ")
print("Welcome,", engineer)</pre>
            <p>In this app, the answers come from the <strong>Program input</strong> box under the editor. It's already filled in with <code>PS-104</code>.</p>
            ${why([
              ["input( )", "the text inside the brackets is the question shown to the user. The answer is what <code>input</code> hands back."],
              ["name = input(…)", "the <code>=</code> catches the answer and stores it, so you can use it later. Without it the answer would be lost."],
              ['"Your name? "', "the space before the closing quote stops the answer being squashed up against the question."],
            ])}
            <p><strong>Your task:</strong> use <code>input()</code> to ask for the outstation name and store it in <code>outstation</code>. Then print <code>Polling outstation</code> followed by the name.</p>`,
          starter: `outstation = "???"\nprint("Polling outstation", outstation)\n`,
          hints: [
            "Replace \"???\" with a call to input().",
            'Give input a question: input("Outstation name? ")',
            'outstation = input("Outstation name? ")',
          ],
          solution: `outstation = input("Outstation name? ")\nprint("Polling outstation", outstation)\n`,
          checks: [
            `assert "input(" in code, "Use input( ) to ask for the outstation name instead of typing it in."`,
            `assert isinstance(ns.get("outstation"), str) and ns["outstation"] not in ("", "???"), "Store the answer from input( ) in the variable outstation."`,
            `assert ("Polling outstation " + ns["outstation"]) in output, "Now print: Polling outstation, then the name."`,
          ],
        },
      ],
    },
    // ------------------------------------------------------------------
    {
      id: "m02-decisions",
      title: "2. Making decisions",
      exercises: [
        {
          id: "m02-e01-if-else",
          title: "High level alarm",
          concepts: ["if", "else", "comparison", "indentation"],
          difficulty: 2,
          intro: `
            <p><code>if</code> runs some lines only when something is true. <code>else</code> runs other lines when it isn't.</p>
            <pre>battery = 11.2
if battery &lt; 11.5:
    print("Battery low")
else:
    print("Battery OK")</pre>
            ${why([
              [":", "the colon at the end of the <code>if</code> line means \"here comes the block of lines that belongs to this\". Forget it and you get a SyntaxError."],
              ["    (4 spaces)", "the indent shows which lines are inside the <code>if</code>. Python uses spaces instead of brackets for this, so lining them up matters. The editor adds them for you after a colon."],
              ["&lt;", "is \"less than\". Others: <code>&gt;</code> greater than, <code>&gt;=</code> at least, <code>&lt;=</code> at most, <code>==</code> equal to, <code>!=</code> not equal."],
              ["==", "two equals signs <em>compare</em>. One equals sign <em>stores</em>. Mixing them up is the most common beginner mistake."],
            ])}
            <p><strong>Your task:</strong> if <code>level</code> is more than 3.0, print <code>ALARM: high level</code>, otherwise print <code>Level OK</code>.</p>`,
          starter: `level = 3.4  # wet well level in metres\n\n# Write your if / else below\n`,
          hints: [
            "Start with: if level > 3.0:",
            "The line after the if needs 4 spaces in front of it.",
            'if level > 3.0:\n    print("ALARM: high level")\nelse:\n    print("Level OK")',
          ],
          solution: `level = 3.4\nif level > 3.0:\n    print("ALARM: high level")\nelse:\n    print("Level OK")\n`,
          checks: [
            `assert "ALARM: high level" in lines, "With level = 3.4 the program should print: ALARM: high level"`,
            `assert "Level OK" not in lines, "Only one message should print. Use else so the second message only shows when the level is fine."`,
            `low = rerun(re.sub(r"level\\s*=\\s*[0-9.]+", "level = 1.2", code, count=1))
assert "Level OK" in low and "ALARM" not in low, "When level is 1.2 your program should print: Level OK. Did you use if and else?"`,
          ],
        },
        {
          id: "m02-e02-elif",
          title: "Reservoir level bands",
          concepts: ["if", "elif", "else", "comparison"],
          difficulty: 2,
          intro: `
            <p>Use <code>elif</code> (short for \"else if\") to test more than two cases. Python checks them top to bottom and runs only the first one that's true.</p>
            <pre>temp = 65
if temp &lt; 40:
    print("Cold")
elif temp &lt; 80:
    print("Warm")
else:
    print("Hot")</pre>
            ${why([
              ["elif", "means \"otherwise, if…\". It only gets checked when everything above it was false."],
              [":", "every <code>if</code>, <code>elif</code> and <code>else</code> line ends with a colon, because each one starts a new block."],
              ["else:", "has no test of its own. It catches everything left over."],
            ])}
            <p><strong>Your task:</strong> print <code>Low</code> if <code>level_pct</code> is under 20, <code>Normal</code> if it's under 80, otherwise <code>High</code>.</p>`,
          starter: `level_pct = 55  # reservoir level, percent full\n\nif level_pct < 20:\n    print("Low")\n# Add an elif for Normal and an else for High\n`,
          hints: [
            "Add a line starting elif level_pct < 80: under the first print.",
            "Line up elif and else with the if (no spaces in front).",
            'elif level_pct < 80:\n    print("Normal")\nelse:\n    print("High")',
          ],
          solution: `level_pct = 55\nif level_pct < 20:\n    print("Low")\nelif level_pct < 80:\n    print("Normal")\nelse:\n    print("High")\n`,
          checks: [
            `assert "Normal" in lines, "With level_pct = 55 the program should print: Normal"`,
            `assert "elif" in code, "Use elif for the middle band."`,
            `for value, want in [(5, "Low"), (95, "High"), (55, "Normal")]:
    out = rerun(re.sub(r"level_pct\\s*=\\s*[0-9.]+", f"level_pct = {value}", code, count=1)).split()
    assert out == [want], f"When level_pct is {value}, your program should print only: {want}"`,
          ],
        },
        {
          id: "m02-e03-and-or",
          title: "Pump running, no flow",
          concepts: ["booleans", "and", "or", "if"],
          difficulty: 2,
          intro: `
            <p><code>True</code> and <code>False</code> are values too. Use <code>and</code> when <em>both</em> things must be true, and <code>or</code> when <em>either</em> is enough.</p>
            <pre>mains_fail = True
on_battery = True
if mains_fail and on_battery:
    print("Running on battery")</pre>
            ${why([
              ["True / False", "start with a capital letter and have no quotes. They are yes/no values, like a binary input being on or off."],
              ["and", "both sides must be true. <code>or</code>: at least one side must be true. <code>not</code> flips true and false."],
            ])}
            <p><strong>Your task:</strong> if the pump is running <em>and</em> the flow is below 5, print <code>Check pump: no flow</code>. Otherwise print <code>Normal</code>.</p>`,
          starter: `pump_running = True\nflow = 1.2  # litres per second\n\n`,
          hints: [
            "You need one if with two tests joined by and.",
            "if pump_running and flow < 5:",
            'if pump_running and flow < 5:\n    print("Check pump: no flow")\nelse:\n    print("Normal")',
          ],
          solution: `pump_running = True\nflow = 1.2\nif pump_running and flow < 5:\n    print("Check pump: no flow")\nelse:\n    print("Normal")\n`,
          checks: [
            `assert "Check pump: no flow" in lines, "With the pump running and 1.2 l/s, print: Check pump: no flow"`,
            `assert re.search(r"\\band\\b", code), "Join the two tests with and."`,
            `off = rerun(re.sub(r"pump_running\\s*=\\s*True", "pump_running = False", code, count=1)).split()
assert off == ["Normal"], "When the pump is stopped your program should print only: Normal"`,
          ],
        },
      ],
    },
    // ------------------------------------------------------------------
    {
      id: "m03-loops-lists",
      title: "3. Lists and loops",
      exercises: [
        {
          id: "m03-e01-for-range",
          title: "Poll each outstation",
          concepts: ["for", "range", "loops"],
          difficulty: 2,
          intro: `
            <p>A <code>for</code> loop repeats lines for each value. <code>range(1, 4)</code> gives 1, 2, 3. It stops <em>before</em> the last number.</p>
            <pre>for pump in range(1, 4):
    print("Pump", pump)</pre>
            ${why([
              ["for pump in", "<code>pump</code> is a variable you name. Each time round the loop it holds the next value."],
              ["range(1, 4)", "start at 1, stop before 4. That catches everyone out at first."],
              [":", "and the indent, again: the indented lines are the ones that repeat."],
            ])}
            <p><strong>Your task:</strong> fix the loop so it prints <code>Polling outstation 1</code> through to <code>Polling outstation 5</code>.</p>`,
          starter: `for number in range(1, 2):\n    print("Polling outstation", number)\n`,
          hints: [
            "Only the numbers in range( ) need to change.",
            "range stops before the second number. To reach 5 you need to stop at 6.",
            "for number in range(1, 6):",
          ],
          solution: `for number in range(1, 6):\n    print("Polling outstation", number)\n`,
          checks: [
            `got = [l for l in lines if l.startswith("Polling outstation")]
assert got == [f"Polling outstation {n}" for n in range(1, 6)], f"Expected outstations 1 to 5, but got {len(got)} line(s). Remember range stops before the second number."`,
            `assert "for" in code, "Use a for loop rather than five print lines."`,
          ],
        },
        {
          id: "m03-e02-lists",
          title: "A list of level readings",
          concepts: ["lists", "for", "loops"],
          difficulty: 2,
          intro: `
            <p>A <strong>list</strong> holds several values in order. A <code>for</code> loop can go through a list one item at a time.</p>
            <pre>pumps = ["Pump 1", "Pump 2"]
for pump in pumps:
    print(pump, "running")</pre>
            ${why([
              ["[ ]", "square brackets make a list. Round brackets are for commands; square brackets are for lists."],
              [",", "commas separate the items in the list."],
              ["pumps / pump", "a common habit: name the list as a plural, and the loop variable as the singular. It reads like English."],
            ])}
            <p><strong>Your task:</strong> loop through <code>levels</code> and print each one followed by <code>m</code>, like <code>2.35 m</code>.</p>`,
          starter: `levels = [2.35, 2.41, 2.48]\n\n# Loop through levels and print each one with " m"\n`,
          hints: [
            "Start with: for level in levels:",
            "Inside the loop, print the level and the unit, separated by a comma.",
            'for level in levels:\n    print(level, "m")',
          ],
          solution: `levels = [2.35, 2.41, 2.48]\nfor level in levels:\n    print(level, "m")\n`,
          checks: [
            `assert lines == ["2.35 m", "2.41 m", "2.48 m"], "Print each level on its own line with m after it, like: 2.35 m"`,
            `assert "for" in code, "Use a for loop to go through the list."`,
          ],
        },
        {
          id: "m03-e03-list-stats",
          title: "Average outlet flow",
          concepts: ["lists", "sum", "len", "max", "arithmetic"],
          difficulty: 3,
          intro: `
            <p>Python has handy commands for lists: <code>sum()</code> adds them up, <code>len()</code> counts them, <code>max()</code> and <code>min()</code> find the biggest and smallest.</p>
            <pre>voltages = [12.6, 12.4, 12.5]
print(sum(voltages) / len(voltages))   # 12.5</pre>
            ${why([
              ["sum(voltages) / len(voltages)", "the total divided by how many there are: that's an average. Each command works out its own brackets first."],
              ["len", "is short for <em>length</em>: how many items are in the list."],
              ["#", "anything after a hash on a line is a note for humans, even at the end of a line of code."],
            ])}
            <p><strong>Your task:</strong> store the average of <code>flows</code> in <code>average</code>, then print <code>Average flow: 43.9 l/s</code> (rounded to 1 place) and <code>Max flow: 45.8</code></p>`,
          starter: `flows = [42.5, 44.0, 43.2, 45.8]  # litres per second\n\naverage = ___\nprint("Average flow:", round(average, 1), "l/s")\n# Print the maximum on the next line\n`,
          hints: [
            "An average is the total divided by how many there are.",
            "average = sum(flows) / len(flows)",
            'print("Max flow:", max(flows))',
          ],
          solution: `flows = [42.5, 44.0, 43.2, 45.8]\naverage = sum(flows) / len(flows)\nprint("Average flow:", round(average, 1), "l/s")\nprint("Max flow:", max(flows))\n`,
          checks: [
            `assert isinstance(ns.get("average"), (int, float)) and abs(ns["average"] - 43.875) < 0.001, "average isn't right yet. Use sum(flows) divided by len(flows)."`,
            `assert "Average flow: 43.9 l/s" in lines, "Print the average like this: Average flow: 43.9 l/s"`,
            `assert "Max flow: 45.8" in lines, "Nearly there. Now print: Max flow: 45.8 using max(flows)."`,
          ],
        },
        {
          id: "m03-e04-while",
          title: "Pump down the wet well",
          concepts: ["while", "loops", "counters"],
          difficulty: 3,
          intro: `
            <p>A <code>while</code> loop keeps going <em>as long as</em> something is true. Something inside it must change, or it never stops. (If that happens, press <strong>Stop</strong>.)</p>
            <pre>retries = 3
while retries &gt; 0:
    print("Calling outstation, tries left:", retries)
    retries = retries - 1</pre>
            ${why([
              ["retries = retries - 1", "work out the right side first (retries minus 1), then store it back in <code>retries</code>. That's how you count down."],
              ["while … :", "the colon and indented lines work just like <code>if</code>, except the block repeats."],
            ])}
            <p><strong>Your task:</strong> the pump lowers the wet well by 30 cm a minute. Count how many minutes it takes to pump down from 120 cm. Add 1 to <code>minutes</code> each time round, then print <code>Minutes to pump down: 4</code></p>`,
          starter: `level_cm = 120\nminutes = 0\n\nwhile level_cm > 0:\n    level_cm = level_cm - 30\n    # add 1 to minutes here\n\nprint("Minutes to pump down:", minutes)\n`,
          hints: [
            "Counting up works like counting down, but with a plus.",
            "Make sure the new line has the same 4-space indent as level_cm = level_cm - 30.",
            "    minutes = minutes + 1",
          ],
          solution: `level_cm = 120\nminutes = 0\nwhile level_cm > 0:\n    level_cm = level_cm - 30\n    minutes = minutes + 1\nprint("Minutes to pump down:", minutes)\n`,
          checks: [
            `assert ns.get("minutes") == 4, f"minutes ended up as {ns.get('minutes')!r}, but it should be 4. Add 1 to minutes inside the loop."`,
            `assert "Minutes to pump down: 4" in lines, "Print the result like this: Minutes to pump down: 4"`,
            `assert "while" in code, "Keep the while loop."`,
          ],
        },
      ],
    },
    // ------------------------------------------------------------------
    {
      id: "m04-functions",
      title: "4. Functions",
      exercises: [
        {
          id: "m04-e01-def-return",
          title: "Your own conversion tool",
          concepts: ["functions", "def", "return", "parameters"],
          difficulty: 3,
          intro: `
            <p>A <strong>function</strong> is your own reusable command. You've been using Python's (<code>print</code>, <code>round</code>…); now make one.</p>
            <pre>def bar_to_metres(bar):
    return bar * 10.2

print(bar_to_metres(2))   # 20.4 metres of water</pre>
            ${why([
              ["def", "short for <em>define</em>. It creates the function but doesn't run it yet."],
              ["(bar)", "the brackets hold the <em>parameter</em>: a name for whatever value gets passed in when the function is used."],
              [":", "and the indent: the indented lines are the function's body."],
              ["return", "hands the answer back to whoever called the function. <code>print</code> only shows it on screen; <code>return</code> lets other code use it."],
            ])}
            <p><strong>Your task:</strong> finish <code>ls_to_m3h</code> so it <em>returns</em> the flow in cubic metres per hour (litres per second × 3.6).</p>`,
          starter: `def ls_to_m3h(ls):\n    # return the flow in m3/h\n    pass\n\nprint(ls_to_m3h(100))\n`,
          hints: [
            "Replace pass with a return line.",
            "Use the parameter name, ls, in your sum.",
            "    return ls * 3.6",
          ],
          solution: `def ls_to_m3h(ls):\n    return ls * 3.6\n\nprint(ls_to_m3h(100))\n`,
          checks: [
            `assert callable(ns.get("ls_to_m3h")), "Keep the function called ls_to_m3h."`,
            `assert ns["ls_to_m3h"](100) is not None, "ls_to_m3h gives back nothing. Use return, not print, inside the function."`,
            `assert abs(ns["ls_to_m3h"](100) - 360) < 1e-6 and abs(ns["ls_to_m3h"](10) - 36) < 1e-6, "ls_to_m3h returns the wrong number. It should be ls * 3.6."`,
          ],
        },
        {
          id: "m04-e02-gas-status",
          title: "RTU battery checker",
          concepts: ["functions", "return", "if", "elif"],
          difficulty: 3,
          intro: `
            <p>Functions can make decisions and return different answers.</p>
            <pre>def door_status(door_open):
    if door_open:
        return "Intruder alarm"
    return "Secure"</pre>
            ${why([
              ["8 spaces", "lines inside an <code>if</code> that's inside a function are indented twice: once for the function, once for the <code>if</code>."],
              ["return", "stops the function straight away. That's why the last <code>return \"Secure\"</code> only happens when the <code>if</code> didn't."],
            ])}
            <p><strong>Your task:</strong> finish <code>battery_status(volts)</code> so it returns <code>"Replace"</code> below 11.0, <code>"Low"</code> from 11.0 up to (not including) 12.0, and <code>"OK"</code> at 12.0 or more. (These are practice thresholds, not a manufacturer's figures.)</p>`,
          starter: `def battery_status(volts):\n    if volts < 11.0:\n        return "Replace"\n    # add the other two levels\n\nprint(battery_status(10.6))\nprint(battery_status(11.5))\nprint(battery_status(12.8))\n`,
          hints: [
            "Add elif volts < 12.0: and return \"Low\" under it.",
            "Then add else: and return \"OK\".",
            '    elif volts < 12.0:\n        return "Low"\n    else:\n        return "OK"',
          ],
          solution: `def battery_status(volts):\n    if volts < 11.0:\n        return "Replace"\n    elif volts < 12.0:\n        return "Low"\n    else:\n        return "OK"\n\nprint(battery_status(10.6))\nprint(battery_status(11.5))\nprint(battery_status(12.8))\n`,
          checks: [
            `assert callable(ns.get("battery_status")), "Keep the function called battery_status."`,
            `for value, want in [(10.6, "Replace"), (11.5, "Low"), (12.8, "OK"), (11.0, "Low"), (12.0, "OK")]:
    got = ns["battery_status"](value)
    assert got == want, f"battery_status({value}) gave {got!r}, but it should be {want!r}."`,
          ],
        },
      ],
    },
    // ------------------------------------------------------------------
    {
      id: "m05-text-files",
      title: "5. Text and files",
      exercises: [
        {
          id: "m05-e01-split",
          title: "Split a point list line",
          concepts: ["strings", "split", "lists", "indexing"],
          difficulty: 3,
          intro: `
            <p>Point lists are often CSV files: one point per line, with the fields separated by commas. <code>.split(",")</code> cuts a line at every comma and gives you a list of pieces.</p>
            <pre>row = "Pump 1,running"
parts = row.split(",")
print(parts)      # ['Pump 1', 'running']
print(parts[0])   # Pump 1</pre>
            ${why([
              [".split", "the dot means \"use a command that belongs to this value\". Text has lots of its own commands, like <code>.split</code>, <code>.upper</code> and <code>.strip</code>."],
              ['(",")', "what to cut at. Here, a comma (in quotes, because it's text)."],
              ["parts[0]", "square brackets after a list pick one item by position. Positions start at <strong>0</strong>, so <code>[0]</code> is the first, <code>[1]</code> the second and <code>[2]</code> the third."],
            ])}
            <p><strong>Your task:</strong> split <code>line</code> and store the pieces in <code>point_type</code>, <code>index</code> and <code>name</code>. Then print <code>AI 0 = Wet well level</code></p>`,
          starter: `line = "AI,0,Wet well level"\n\nparts = ___\npoint_type = ___\nindex = ___\nname = ___\nprint(point_type, index, "=", name)\n`,
          hints: [
            'parts = line.split(",")',
            "The first piece is parts[0], the second parts[1], the third parts[2].",
            "point_type = parts[0]\nindex = parts[1]\nname = parts[2]",
          ],
          solution: `line = "AI,0,Wet well level"\nparts = line.split(",")\npoint_type = parts[0]\nindex = parts[1]\nname = parts[2]\nprint(point_type, index, "=", name)\n`,
          checks: [
            `assert ns.get("point_type") == "AI", f"point_type is {ns.get('point_type')!r}, but it should be 'AI'. Remember the first piece is [0]."`,
            `assert ns.get("index") == "0" and ns.get("name") == "Wet well level", "index should be '0' and name should be 'Wet well level'. Use parts[1] and parts[2]."`,
            `assert "AI 0 = Wet well level" in lines, "Print it like this: AI 0 = Wet well level"`,
          ],
        },
        {
          id: "m05-e02-slice-float",
          title: "Slice text and make numbers",
          concepts: ["strings", "slicing", "float", "types"],
          difficulty: 3,
          intro: `
            <p>Some logs use fixed-width columns: the tag is always the first 4 characters, then a space, then the value, like <code>LT01 2.350</code>. Cut text by position with a <strong>slice</strong>.</p>
            <pre>tag = "PS104-LT01"
print(tag[:5])    # PS104
print(tag[6:])    # LT01</pre>
            <p>Text that looks like a number is still text. <code>float()</code> turns it into a real number you can do maths with.</p>
            ${why([
              ["[:4]", "a slice: from the start up to (not including) position 4. That's the first 4 characters."],
              ["[5:]", "from position 5 to the end. The colon means \"up to\" or \"from\"; leave a side empty to mean the start or the end."],
              ["float( )", "a <em>float</em> is a number with a decimal point. <code>int()</code> is for whole numbers. <code>\"2.35\" + 0.5</code> is an error; <code>float(\"2.35\") + 0.5</code> is 2.85."],
            ])}
            <p><strong>Your task:</strong> set <code>tag</code> to the first 4 characters and <code>value</code> to the part after the space, as a number. Then print <code>LT01 2.85</code> (the value plus 0.5).</p>`,
          starter: `raw = "LT01 2.350"\n\ntag = raw[:2]\nvalue = raw[5:]\nprint(tag, value + 0.5)\n`,
          hints: [
            "The tag is 4 characters long, so the slice should be [:4].",
            "Wrap the second slice in float( ) so you can add to it.",
            "tag = raw[:4]\nvalue = float(raw[5:])",
          ],
          solution: `raw = "LT01 2.350"\ntag = raw[:4]\nvalue = float(raw[5:])\nprint(tag, value + 0.5)\n`,
          checks: [
            `assert ns.get("tag") == "LT01", f"tag is {ns.get('tag')!r}, but it should be the first 4 characters: 'LT01'."`,
            `assert isinstance(ns.get("value"), float), "value is still text. Wrap the slice in float( ) to make it a number."`,
            `assert ns["value"] == 2.35, f"value is {ns['value']!r}, but it should be 2.35."`,
            `assert "LT01 2.85" in lines, "Print the tag and the value plus 0.5: LT01 2.85"`,
          ],
        },
        {
          id: "m05-e03-dictionaries",
          title: "Look up DNP3 point types",
          concepts: ["dictionaries", "lookup", "len"],
          difficulty: 3,
          intro: `
            <p>A <strong>dictionary</strong> pairs a <em>key</em> with a <em>value</em>, like a real dictionary pairs a word with its meaning. It's ideal for turning short codes into full names.</p>
            <pre>units = {"Wet well level": "m", "Outlet flow": "l/s"}
print(units["Outlet flow"])   # l/s
units["Battery"] = "V"        # add a new pair</pre>
            <p>In DNP3, each point has a type: an <strong>analog input</strong> (a measured value like a level), a <strong>binary input</strong> (on/off, like pump running), a <strong>binary output</strong> (a control, like pump start) or a <strong>counter</strong>.</p>
            ${why([
              ["{ }", "curly brackets make a dictionary. (In an f-string they mean something else: a gap to fill.)"],
              [":", "inside a dictionary, the colon links each key to its value: <code>key: value</code>."],
              ['["BI"]', "square brackets after a dictionary look up a key, just as they pick a position in a list."],
            ])}
            <p><strong>Your task:</strong> print the name for <code>"BI"</code>, add <code>"CTR"</code> with the name <code>"Counter"</code>, then print how many types <code>types</code> has (it should be 4).</p>`,
          starter: `types = {"AI": "Analog input", "BI": "Binary input", "BO": "Binary output"}\n\n# 1. print the name for BI\n# 2. add CTR: Counter\n# 3. print how many types there are\n`,
          hints: [
            'print(types["BI"])',
            'types["CTR"] = "Counter"',
            "print(len(types))",
          ],
          solution: `types = {"AI": "Analog input", "BI": "Binary input", "BO": "Binary output"}\nprint(types["BI"])\ntypes["CTR"] = "Counter"\nprint(len(types))\n`,
          checks: [
            `assert "Binary input" in lines, 'Print the name for "BI". It should show: Binary input'`,
            `assert isinstance(ns.get("types"), dict) and ns["types"].get("CTR") == "Counter", 'Add the new pair with types["CTR"] = "Counter"'`,
            `assert "4" in lines, "Finally, print len(types). It should be 4."`,
          ],
        },
        {
          id: "m05-e04-read-file",
          title: "Read readings from a file",
          concepts: ["files", "open", "with", "loops", "float"],
          difficulty: 4,
          files: { "levels.txt": SAMPLE_LEVELS },
          intro: `
            <p>Real data lives in files. This exercise comes with a file called <code>levels.txt</code>, one wet well level per line:</p>
            ${showFile(SAMPLE_LEVELS)}
            <p>Open it and loop through its lines:</p>
            <pre>with open("levels.txt") as f:
    for line in f:
        print(line.strip())</pre>
            ${why([
              ["with … as f:", "opens the file and calls it <code>f</code> inside the block. When the block ends, Python closes the file for you."],
              ['open("levels.txt")', "the file name is text, so it's in quotes."],
              [".strip()", "each line ends with an invisible new-line character. <code>.strip()</code> trims it off."],
              ["highest = 0", "set a starting value <em>before</em> the loop, then update it inside. That's how you keep track of the biggest so far."],
            ])}
            <p><strong>Your task:</strong> read every level from the file, turn each into a number, and print <code>Highest: 2.62</code> at the end. Don't type the numbers in yourself: the check swaps in a different file to make sure your code really reads it.</p>`,
          starter: `highest = 0\n\nwith open("levels.txt") as f:\n    for line in f:\n        level = line.strip()\n        # if this level is bigger than highest, store it in highest\n\nprint("Highest:", highest)\n`,
          hints: [
            "Turn each line into a number with float( ).",
            "Inside the loop: if level > highest:  then  highest = level",
            "        level = float(line.strip())\n        if level > highest:\n            highest = level",
          ],
          solution: `highest = 0\nwith open("levels.txt") as f:\n    for line in f:\n        level = float(line.strip())\n        if level > highest:\n            highest = level\nprint("Highest:", highest)\n`,
          checks: [
            `assert "Highest: 2.62" in lines, "The output should end with: Highest: 2.62"`,
            `other = rerun(code, {"levels.txt": "1.10\\n3.05\\n0.95\\n"})
assert "Highest: 3.05" in other, "With a different file your code didn't find the highest level. Make sure it reads the numbers from the file."`,
          ],
        },
      ],
    },
    // ------------------------------------------------------------------
    {
      id: "m06-wits-dnp3",
      title: "6. WITS-DNP3 telemetry files",
      exercises: [
        {
          id: "m06-e01-parse-point",
          title: "A point list parser",
          concepts: ["wits", "dnp3", "functions", "split", "int", "tuples"],
          difficulty: 4,
          intro: `
            <p>In DNP3, every point on an outstation is known by its <strong>type</strong> and its <strong>index</strong>, a number starting at 0. So <code>AI 0</code> is the first analog input and <code>BI 2</code> the third binary input. SCADA and the RTU must agree on these, which is why point lists matter.</p>
            <p>Write a function that turns one point list line into its parts.</p>
            <pre>def split_tag(tag):
    parts = tag.split("-")
    return parts[0], parts[1]

site, instrument = split_tag("PS104-LT01")</pre>
            ${why([
              ["return a, b", "a comma lets a function hand back several things at once (Python calls the group a <em>tuple</em>)."],
              ["site, instrument = …", "and commas on the left catch them, in order."],
              ["int( )", "turns text like <code>\"2\"</code> into a whole number. Indexes are whole numbers, so use <code>int</code>, not <code>float</code>."],
            ])}
            <p><strong>Your task:</strong> finish <code>parse_point(line)</code> so it returns the type, the index <em>as a whole number</em>, and the name. <code>parse_point("BI,2,Mains fail,")</code> should give <code>("BI", 2, "Mains fail")</code>. Lines read from files end with invisible new-line characters, so strip first.</p>`,
          starter: `def parse_point(line):\n    parts = line.strip().split(",")\n    # return the type, the index as a number, and the name\n\nprint(parse_point("AI,0,Wet well level,m"))\nprint(parse_point("BI,2,Mains fail,"))\n`,
          hints: [
            "The type is parts[0], the index parts[1] and the name parts[2].",
            "The index needs int( ) around it.",
            "    return parts[0], int(parts[1]), parts[2]",
          ],
          solution: `def parse_point(line):\n    parts = line.strip().split(",")\n    return parts[0], int(parts[1]), parts[2]\n\nprint(parse_point("AI,0,Wet well level,m"))\nprint(parse_point("BI,2,Mains fail,"))\n`,
          checks: [
            `assert callable(ns.get("parse_point")), "Keep the function called parse_point."`,
            `got = ns["parse_point"]("BI,2,Mains fail,")
assert got is not None, "parse_point gives back nothing. Add a return line."
assert tuple(got) == ("BI", 2, "Mains fail"), f'parse_point("BI,2,Mains fail,") gave {got!r}, but it should be ("BI", 2, "Mains fail"). Is the index a whole number?'`,
            `got = ns["parse_point"]("AI,1,Outlet flow,l/s\\r\\n")
assert tuple(got) == ("AI", 1, "Outlet flow"), "It doesn't work when the line ends with new-line characters. Strip the line first."`,
          ],
        },
        {
          id: "m06-e02-count-points",
          title: "Count points by type",
          concepts: ["wits", "dnp3", "files", "csv", "dictionaries", "loops"],
          difficulty: 4,
          files: { "points.csv": SAMPLE_POINTS },
          intro: `
            <p>Here's <code>points.csv</code>, a small outstation point list. The first line is a <strong>header</strong> naming the columns.</p>
            ${showFile(SAMPLE_POINTS)}
            ${PRACTICE_NOTE}
            ${why([
              ["next(f)", "reads one line from the file and moves on. Calling it once before the loop skips the header."],
              ["counts = {}", "empty curly brackets make an empty dictionary, ready to fill in the loop."],
              ["counts.get(t, 0)", "looks up <code>t</code>, but gives <code>0</code> if it isn't there yet. Without it, the first lookup of each type would be an error."],
              ["counts[t] = … + 1", "add one to that type's count and store it back."],
            ])}
            <p><strong>Your task:</strong> count how many points of each type there are, and print one line per type, like <code>AI: 3</code>. You should get <code>AI: 3</code>, <code>BI: 3</code>, <code>BO: 1</code> and <code>CTR: 1</code>.</p>`,
          starter: `counts = {}\n\nwith open("points.csv") as f:\n    next(f)  # skip the header line\n    for line in f:\n        point_type = line.split(",")[0]\n        # add 1 to counts for this point_type\n\nfor point_type in counts:\n    print(f"{point_type}: {counts[point_type]}")\n`,
          hints: [
            "Each time round, the count for point_type goes up by 1.",
            "Use counts.get(point_type, 0) to get the count so far (0 if it's new).",
            "        counts[point_type] = counts.get(point_type, 0) + 1",
          ],
          solution: `counts = {}\nwith open("points.csv") as f:\n    next(f)\n    for line in f:\n        point_type = line.split(",")[0]\n        counts[point_type] = counts.get(point_type, 0) + 1\n\nfor point_type in counts:\n    print(f"{point_type}: {counts[point_type]}")\n`,
          checks: [
            `assert isinstance(ns.get("counts"), dict) and ns["counts"], "counts is still empty. Add 1 for each line inside the loop."`,
            `assert ns["counts"] == {"AI": 3, "BI": 3, "BO": 1, "CTR": 1}, f"counts is {ns['counts']!r}. It should be AI 3, BI 3, BO 1, CTR 1. Did you skip the header line?"`,
            `assert all(x in lines for x in ["AI: 3", "BI: 3", "BO: 1", "CTR: 1"]), "Print one line per type, like: AI: 3"`,
            `other = rerun(code, {"points.csv": "type,index,name,units\\nAI,0,Level,m\\nBO,0,Start,\\nBO,1,Stop,\\n"})
assert "AI: 1" in other and "BO: 2" in other, "With a different point list your code didn't count correctly. Make sure it reads the file."`,
          ],
        },
        {
          id: "m06-e03-device-profile",
          title: "Read a device profile (XML)",
          concepts: ["wits", "xml", "files", "loops", "modules"],
          difficulty: 5,
          files: { "profile.xml": SAMPLE_PROFILE },
          intro: `
            <p>Each WITS device has a <strong>device profile</strong>: an XML file describing the device and its points, which SCADA can import. Real profiles are much bigger. Here's a cut-down practice one, <code>profile.xml</code>:</p>
            ${showFile(SAMPLE_PROFILE)}
            ${PRACTICE_NOTE}
            <p>Python comes with a <strong>module</strong> for reading XML, called ElementTree.</p>
            <pre>import xml.etree.ElementTree as ET
root = ET.parse("profile.xml").getroot()
device = root.find("device")
print(device.get("name"))        # Practice RTU</pre>
            ${why([
              ["import … as ET", "loads extra tools that come with Python, and gives them a short nickname, <code>ET</code>, so you don't have to type the long name."],
              ["&lt;point … /&gt;", "in XML, things in angle brackets are <em>elements</em>. <code>name=\"…\"</code> inside one is an <em>attribute</em>."],
              ['.find("device")', "finds the first element with that name. <code>.findall(\"analogInputs/point\")</code> finds every <code>point</code> inside <code>analogInputs</code>; the slash means \"inside\"."],
              ['.get("firmware")', "reads an attribute's value. It always comes back as text."],
            ])}
            <p><strong>Your task:</strong> print <code>Firmware: 2.4.1</code>, then one line per analog input like <code>AI0 Wet well level (m)</code>.</p>`,
          starter: `import xml.etree.ElementTree as ET\n\nroot = ET.parse("profile.xml").getroot()\ndevice = root.find("device")\n# 1. print the firmware\n\n# 2. loop through root.findall("analogInputs/point") and print each one\n`,
          hints: [
            'print("Firmware:", device.get("firmware"))',
            'for point in root.findall("analogInputs/point"):',
            '    print(f"AI{point.get(\'index\')} {point.get(\'name\')} ({point.get(\'units\')})")',
          ],
          solution: `import xml.etree.ElementTree as ET\n\nroot = ET.parse("profile.xml").getroot()\ndevice = root.find("device")\nprint("Firmware:", device.get("firmware"))\nfor point in root.findall("analogInputs/point"):\n    print(f"AI{point.get('index')} {point.get('name')} ({point.get('units')})")\n`,
          checks: [
            `assert "Firmware: 2.4.1" in lines, "First print the firmware: Firmware: 2.4.1"`,
            `assert "AI0 Wet well level (m)" in lines and "AI1 Outlet flow (l/s)" in lines, "Print each analog input like: AI0 Wet well level (m)"`,
            `assert not any("Pump 1 running" in l for l in lines), "Only the analog inputs should be listed, not the binary inputs."`,
            `other = rerun(code, {"profile.xml": ${JSON.stringify(OTHER_PROFILE)}})
assert "Firmware: 3.0.0" in other and "AI2 Inlet flow (l/s)" in other, "With a different profile your code didn't print the new details. Make sure it reads everything from the file."`,
          ],
        },
        {
          id: "m06-e04-event-log",
          title: "Find lost comms in an event log",
          concepts: ["wits", "dnp3", "files", "csv", "lists", "if"],
          difficulty: 5,
          files: { "events.csv": SAMPLE_EVENTS },
          intro: `
            <p>DNP3 points carry <strong>quality flags</strong> alongside their values. <code>ONLINE</code> means the value is good; <code>COMM_LOST</code> means the link to the device was lost, so the value can't be trusted. Here's a practice event log, <code>events.csv</code>:</p>
            ${showFile(SAMPLE_EVENTS)}
            ${PRACTICE_NOTE}
            ${why([
              ["lost = []", "empty square brackets make an empty list, ready to collect results."],
              [".append(x)", "adds <code>x</code> to the end of a list."],
              ["time, point, value, flag = …", "when you know a line has exactly 4 parts, you can catch them all at once with 4 names and commas."],
              ['", ".join(lost)', "glues a list of text together into one string, with <code>\", \"</code> between each item."],
            ])}
            <p><strong>Your task:</strong> collect the point of every <code>COMM_LOST</code> event in the list <code>lost</code>, then print <code>Comms lost: AI1, BI0</code> and <code>Total: 2</code>.</p>`,
          starter: `lost = []\n\nwith open("events.csv") as f:\n    next(f)  # skip the header\n    for line in f:\n        time, point, value, flag = line.strip().split(",")\n        # if the flag is COMM_LOST, add the point to lost\n\nprint("Comms lost:", ", ".join(lost))\nprint("Total:", len(lost))\n`,
          hints: [
            'Compare the flag with == : if flag == "COMM_LOST":',
            "Inside the if, use lost.append(point)",
            '        if flag == "COMM_LOST":\n            lost.append(point)',
          ],
          solution: `lost = []\nwith open("events.csv") as f:\n    next(f)\n    for line in f:\n        time, point, value, flag = line.strip().split(",")\n        if flag == "COMM_LOST":\n            lost.append(point)\n\nprint("Comms lost:", ", ".join(lost))\nprint("Total:", len(lost))\n`,
          checks: [
            `assert ns.get("lost") == ["AI1", "BI0"], f"lost is {ns.get('lost')!r}, but it should be ['AI1', 'BI0']."`,
            `assert "Comms lost: AI1, BI0" in lines and "Total: 2" in lines, "Print: Comms lost: AI1, BI0 and then Total: 2"`,
            `other = rerun(code, {"events.csv": "time,point,value,flag\\n2026-12-02 01:00:00,AI2,12.1,COMM_LOST\\n2026-12-02 01:05:00,AI2,12.4,ONLINE\\n"})
assert "Comms lost: AI2" in other and "Total: 1" in other, "With a different log your code didn't find the right events. Make sure it reads the file."`,
          ],
        },
      ],
    },
  ],
};

export function allExercises() {
  return course.modules.flatMap((m) => m.exercises.map((e) => ({ ...e, moduleId: m.id, moduleTitle: m.title })));
}
