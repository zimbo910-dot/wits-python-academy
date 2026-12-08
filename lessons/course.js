// Course content.
// Licensed under the Apache License, Version 2.0.
//
// Exercise fields:
//   id          stable id; progress is stored against it, so never rename one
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
// WITS notes: the examples use WITS Level 0 (ASCII) records. A record starts with
// a line "&&" and ends with "!!". Each line in between is a 4-digit item code
// (2-digit record number + 2-digit item number) followed straight away by the value.
// Record 01 is the general time-based drilling record; the items used here are
// 0108 bit depth, 0110 hole depth, 0113 rate of penetration, 0114 hook load.

/** A "Why these symbols?" box. rows: [[symbol, explanation], ...] (HTML allowed). */
function why(rows) {
  const items = rows.map(([sym, text]) => `<li><code>${sym}</code> ${text}</li>`).join("");
  return `<div class="why"><strong>Why these symbols?</strong><ul>${items}</ul></div>`;
}

const SAMPLE_DEPTHS = "2500.5\n2501.0\n2501.8\n2502.6\n";
const SAMPLE_WITS = "&&\n01082500.5\n01102510.0\n011325.3\n0114182.4\n!!\n";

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
          title: "Say hello to the rig",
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
            <p><strong>Your task:</strong> make the program print exactly <code>Hello, rig!</code></p>
            <p>Press <strong>Run</strong> to try it, then <strong>Check</strong> to see if you got it.</p>`,
          starter: `# Lines starting with # are notes for humans. Python ignores them.\n# Change the text inside the quotes:\nprint("Hello, world!")\n`,
          hints: [
            "Only the text inside the quotes needs to change.",
            "Watch the details: a capital H, a comma after Hello, and an exclamation mark at the end.",
            'The whole line is: print("Hello, rig!")',
          ],
          solution: `print("Hello, rig!")\n`,
          checks: [
            `assert output.strip() != "", "Nothing was printed yet. Use print( ) to show some text."`,
            `assert "Hello, rig!" in lines, "Close! The output should be exactly: Hello, rig!  Check capitals, the comma and the exclamation mark."`,
          ],
        },
        {
          id: "m01-e02-bit-depth",
          title: "Store a bit depth",
          concepts: ["variables", "numbers", "print"],
          difficulty: 1,
          intro: `
            <p>A <strong>variable</strong> is a name that holds a value. Rig software keeps readings like depth in variables.</p>
            <pre>hook_load = 182.4
print("Hook load:", hook_load, "t")</pre>
            <p>That prints <code>Hook load: 182.4 t</code>. Numbers do <em>not</em> go in quotes.</p>
            ${why([
              ["=", "means \"store the value on the right in the name on the left\". It is not \"equals\" like in maths; read it as \"becomes\"."],
              ["_", "the underscore joins words in a name, because names can't have spaces. <code>hook load</code> would be two names; <code>hook_load</code> is one."],
              [",", "inside <code>print( )</code>, commas separate the different things to show. Python puts a space between each one for you."],
              ["182.4", "a number has no quotes. With quotes, <code>\"182.4\"</code> would be text that just looks like a number, and you couldn't do maths with it."],
            ])}
            <p><strong>Your task:</strong></p>
            <ol>
              <li>Make a variable called <code>bit_depth</code> that holds the number <code>2500.5</code></li>
              <li>Print <code>Bit depth: 2500.5 m</code> using that variable</li>
            </ol>`,
          starter: `# Make your variable on the next line\n\n# Then print it with a label and units\n`,
          hints: [
            "A variable is made with a name, an equals sign, then the value: name = value",
            "Write bit_depth = 2500.5 (no quotes, because it is a number).",
            'print can show several things separated by commas: print("Bit depth:", bit_depth, "m")',
          ],
          solution: `bit_depth = 2500.5\nprint("Bit depth:", bit_depth, "m")\n`,
          checks: [
            `assert "bit_depth" in ns, "I can't find a variable called bit_depth. Check the spelling, including the underscore."`,
            `assert not isinstance(ns["bit_depth"], str), "bit_depth holds text. Remove the quotes so it holds a number."`,
            `assert ns["bit_depth"] == 2500.5, f"bit_depth is {ns['bit_depth']!r}, but it should be 2500.5"`,
            `assert "Bit depth: 2500.5 m" in lines, "bit_depth is right! Now print exactly: Bit depth: 2500.5 m"`,
          ],
        },
        {
          id: "m01-e03-feet-to-metres",
          title: "Feet to metres",
          concepts: ["numbers", "arithmetic", "round"],
          difficulty: 1,
          intro: `
            <p>Python is a calculator. It uses <code>+</code> add, <code>-</code> subtract, <code>*</code> multiply and <code>/</code> divide.</p>
            <pre>pipe_length_ft = 31
pipe_length_m = pipe_length_ft * 0.3048
print(round(pipe_length_m, 2))</pre>
            <p>That prints <code>9.45</code>.</p>
            ${why([
              ["*", "is multiply. Keyboards have no × sign, so programming uses the star."],
              [".", "in a number, the dot is the decimal point. Python always uses a dot, never a comma, for decimals."],
              ["round(x, 2)", "<code>round</code> is another command. Its brackets hold two things, split by a comma: the number, and how many decimal places to keep."],
              ["( ( ) )", "brackets inside brackets are worked out from the inside first, just like in maths."],
            ])}
            <p><strong>Your task:</strong> the bit is at <code>8200</code> feet. Work out <code>depth_m</code> (1 foot = 0.3048 m) and print it rounded to 1 decimal place. It should print <code>2499.4</code></p>`,
          starter: `depth_ft = 8200\ndepth_m = ___\nprint(round(depth_m, 1))\n`,
          hints: [
            "Replace ___ with a sum that uses depth_ft.",
            "To turn feet into metres, multiply by 0.3048.",
            "depth_m = depth_ft * 0.3048",
          ],
          solution: `depth_ft = 8200\ndepth_m = depth_ft * 0.3048\nprint(round(depth_m, 1))\n`,
          checks: [
            `assert "depth_m" in ns, "Keep the variable called depth_m."`,
            `assert isinstance(ns["depth_m"], (int, float)) and abs(ns["depth_m"] - 2499.36) < 0.001, "depth_m isn't right yet. It should be depth_ft multiplied by 0.3048."`,
            `assert "2499.4" in lines, "The number is right! Now print it with round(depth_m, 1)."`,
          ],
        },
        {
          id: "m01-e04-fstrings",
          title: "Build a status message",
          concepts: ["strings", "f-strings", "variables"],
          difficulty: 2,
          intro: `
            <p>An <strong>f-string</strong> lets you drop variables straight into text. Put an <code>f</code> before the opening quote and the variable name in curly brackets.</p>
            <pre>rig = "Rig 12"
crew = 14
print(f"{rig} has {crew} crew on board")</pre>
            <p>That prints <code>Rig 12 has 14 crew on board</code>.</p>
            ${why([
              ['f"…"', "the <code>f</code> stands for <em>formatted</em>. It tells Python to look inside the text for curly brackets and fill them in."],
              ["{ }", "curly brackets mark a gap to fill. Whatever variable name is inside gets swapped for its value."],
              ['"Rig 12"', "this value is text, so it needs quotes. <code>crew = 14</code> is a number, so it doesn't."],
            ])}
            <p><strong>Your task:</strong> using the two variables and an f-string, print exactly <code>Well Alpha-7 is at 2500.5 m</code></p>`,
          starter: `well_name = "Alpha-7"\ndepth = 2500.5\n\n# This prints the names, not the values. Fix it with an f-string:\nprint("Well well_name is at depth m")\n`,
          hints: [
            "Put the letter f right before the opening quote.",
            "Wrap each variable name in curly brackets: {well_name}",
            'print(f"Well {well_name} is at {depth} m")',
          ],
          solution: `well_name = "Alpha-7"\ndepth = 2500.5\nprint(f"Well {well_name} is at {depth} m")\n`,
          checks: [
            `assert "Well Alpha-7 is at 2500.5 m" in lines, "Not yet. The output should be: Well Alpha-7 is at 2500.5 m"`,
            `assert "{" in code, "That's the right text, but use an f-string with {well_name} and {depth} so it updates when the values change."`,
          ],
        },
        {
          id: "m01-e05-input",
          title: "Ask the user a question",
          concepts: ["input", "strings", "variables"],
          difficulty: 2,
          stdin: "Alpha-7",
          intro: `
            <p><code>input()</code> pauses, asks the user to type something, and gives you back what they typed as text.</p>
            <pre>operator = input("Your name? ")
print("Welcome,", operator)</pre>
            <p>In this app, the answers come from the <strong>Program input</strong> box under the editor. It's already filled in with <code>Alpha-7</code>.</p>
            ${why([
              ["input( )", "the text inside the brackets is the question shown to the user. The answer is what <code>input</code> hands back."],
              ["name = input(…)", "the <code>=</code> catches the answer and stores it, so you can use it later. Without it the answer would be lost."],
              ['"Your name? "', "the space before the closing quote stops the answer being squashed up against the question."],
            ])}
            <p><strong>Your task:</strong> use <code>input()</code> to ask for the well name and store it in <code>well</code>. Then print <code>Logging data for</code> followed by the name.</p>`,
          starter: `well = "???"\nprint("Logging data for", well)\n`,
          hints: [
            "Replace \"???\" with a call to input().",
            'Give input a question: input("Well name? ")',
            'well = input("Well name? ")',
          ],
          solution: `well = input("Well name? ")\nprint("Logging data for", well)\n`,
          checks: [
            `assert "input(" in code, "Use input( ) to ask for the well name instead of typing it in."`,
            `assert isinstance(ns.get("well"), str) and ns["well"] not in ("", "???"), "Store the answer from input( ) in the variable well."`,
            `assert ("Logging data for " + ns["well"]) in output, "Now print: Logging data for, then the well name."`,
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
          title: "Hook load alarm",
          concepts: ["if", "else", "comparison", "indentation"],
          difficulty: 2,
          intro: `
            <p><code>if</code> runs some lines only when something is true. <code>else</code> runs other lines when it isn't.</p>
            <pre>pressure = 3500
if pressure > 3000:
    print("High pressure")
else:
    print("Pressure OK")</pre>
            ${why([
              [":", "the colon at the end of the <code>if</code> line means \"here comes the block of lines that belongs to this\". Forget it and you get a SyntaxError."],
              ["    (4 spaces)", "the indent shows which lines are inside the <code>if</code>. Python uses spaces instead of brackets for this, so lining them up matters. The editor adds them for you after a colon."],
              ["&gt;", "is \"greater than\". Others: <code>&lt;</code> less than, <code>&gt;=</code> at least, <code>&lt;=</code> at most, <code>==</code> equal to, <code>!=</code> not equal."],
              ["==", "two equals signs <em>compare</em>. One equals sign <em>stores</em>. Mixing them up is the most common beginner mistake."],
            ])}
            <p><strong>Your task:</strong> if <code>hook_load</code> is more than 250, print <code>ALARM: hook load high</code>, otherwise print <code>Hook load OK</code>.</p>`,
          starter: `hook_load = 265\n\n# Write your if / else below\n`,
          hints: [
            "Start with: if hook_load > 250:",
            "The line after the if needs 4 spaces in front of it.",
            'if hook_load > 250:\n    print("ALARM: hook load high")\nelse:\n    print("Hook load OK")',
          ],
          solution: `hook_load = 265\nif hook_load > 250:\n    print("ALARM: hook load high")\nelse:\n    print("Hook load OK")\n`,
          checks: [
            `assert "ALARM: hook load high" in lines, "With hook_load = 265 the program should print: ALARM: hook load high"`,
            `assert "Hook load OK" not in lines, "Only one message should print. Use else so the second message only shows when the load is fine."`,
            `low = rerun(re.sub(r"hook_load\\s*=\\s*[0-9.]+", "hook_load = 200", code, count=1))
assert "Hook load OK" in low and "ALARM" not in low, "When hook_load is 200 your program should print: Hook load OK. Did you use if and else?"`,
          ],
        },
        {
          id: "m02-e02-elif",
          title: "Rate of penetration bands",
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
            <p><strong>Your task:</strong> print <code>Slow</code> if <code>rop</code> is under 10, <code>Normal</code> if it's under 30, otherwise <code>Fast</code>.</p>`,
          starter: `rop = 18  # metres per hour\n\nif rop < 10:\n    print("Slow")\n# Add an elif for Normal and an else for Fast\n`,
          hints: [
            "Add a line starting elif rop < 30: under the first print.",
            "Line up elif and else with the if (no spaces in front).",
            'elif rop < 30:\n    print("Normal")\nelse:\n    print("Fast")',
          ],
          solution: `rop = 18\nif rop < 10:\n    print("Slow")\nelif rop < 30:\n    print("Normal")\nelse:\n    print("Fast")\n`,
          checks: [
            `assert "Normal" in lines, "With rop = 18 the program should print: Normal"`,
            `assert "elif" in code, "Use elif for the middle band."`,
            `for value, want in [(5, "Slow"), (45, "Fast"), (18, "Normal")]:
    out = rerun(re.sub(r"rop\\s*=\\s*[0-9.]+", f"rop = {value}", code, count=1)).split()
    assert out == [want], f"When rop is {value}, your program should print only: {want}"`,
          ],
        },
        {
          id: "m02-e03-and-or",
          title: "Two conditions at once",
          concepts: ["booleans", "and", "or", "if"],
          difficulty: 2,
          intro: `
            <p><code>True</code> and <code>False</code> are values too. Use <code>and</code> when <em>both</em> things must be true, and <code>or</code> when <em>either</em> is enough.</p>
            <pre>alarm_on = True
crew_on_floor = False
if alarm_on and crew_on_floor:
    print("Clear the floor")</pre>
            ${why([
              ["True / False", "start with a capital letter and have no quotes. They are yes/no values, not text."],
              ["and", "both sides must be true. <code>or</code>: at least one side must be true. <code>not</code> flips true and false."],
            ])}
            <p><strong>Your task:</strong> if the pump is on <em>and</em> the standpipe pressure is above 3000, print <code>Check pressure</code>. Otherwise print <code>Normal</code>.</p>`,
          starter: `pump_on = True\nstandpipe_pressure = 3200  # psi\n\n`,
          hints: [
            "You need one if with two tests joined by and.",
            "if pump_on and standpipe_pressure > 3000:",
            'if pump_on and standpipe_pressure > 3000:\n    print("Check pressure")\nelse:\n    print("Normal")',
          ],
          solution: `pump_on = True\nstandpipe_pressure = 3200\nif pump_on and standpipe_pressure > 3000:\n    print("Check pressure")\nelse:\n    print("Normal")\n`,
          checks: [
            `assert "Check pressure" in lines, "With the pump on and 3200 psi, print: Check pressure"`,
            `assert re.search(r"\\band\\b", code), "Join the two tests with and."`,
            `off = rerun(re.sub(r"pump_on\\s*=\\s*True", "pump_on = False", code, count=1)).split()
assert off == ["Normal"], "When the pump is off your program should print only: Normal"`,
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
          title: "Count the stands",
          concepts: ["for", "range", "loops"],
          difficulty: 2,
          intro: `
            <p>A <code>for</code> loop repeats lines for each value. <code>range(1, 4)</code> gives 1, 2, 3. It stops <em>before</em> the last number.</p>
            <pre>for joint in range(1, 4):
    print("Joint", joint)</pre>
            ${why([
              ["for joint in", "<code>joint</code> is a variable you name. Each time round the loop it holds the next value."],
              ["range(1, 4)", "start at 1, stop before 4. That catches everyone out at first."],
              [":", "and the indent, again: the indented lines are the ones that repeat."],
            ])}
            <p><strong>Your task:</strong> fix the loop so it prints <code>Stand 1</code> through to <code>Stand 5</code>.</p>`,
          starter: `for number in range(1, 2):\n    print("Stand", number)\n`,
          hints: [
            "Only the numbers in range( ) need to change.",
            "range stops before the second number. To reach 5 you need to stop at 6.",
            "for number in range(1, 6):",
          ],
          solution: `for number in range(1, 6):\n    print("Stand", number)\n`,
          checks: [
            `got = [l for l in lines if l.startswith("Stand")]
assert got == [f"Stand {n}" for n in range(1, 6)], f"Expected Stand 1 to Stand 5, but got {len(got)} line(s). Remember range stops before the second number."`,
            `assert "for" in code, "Use a for loop rather than five print lines."`,
          ],
        },
        {
          id: "m03-e02-lists",
          title: "A list of depth readings",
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
            <p><strong>Your task:</strong> loop through <code>depths</code> and print each one followed by <code>m</code>, like <code>2500.5 m</code>.</p>`,
          starter: `depths = [2500.5, 2501.0, 2501.8]\n\n# Loop through depths and print each one with " m"\n`,
          hints: [
            "Start with: for depth in depths:",
            "Inside the loop, print the depth and the unit, separated by a comma.",
            'for depth in depths:\n    print(depth, "m")',
          ],
          solution: `depths = [2500.5, 2501.0, 2501.8]\nfor depth in depths:\n    print(depth, "m")\n`,
          checks: [
            `assert lines == ["2500.5 m", "2501.0 m", "2501.8 m"], "Print each depth on its own line with m after it, like: 2500.5 m"`,
            `assert "for" in code, "Use a for loop to go through the list."`,
          ],
        },
        {
          id: "m03-e03-list-stats",
          title: "Average weight on bit",
          concepts: ["lists", "sum", "len", "max", "arithmetic"],
          difficulty: 3,
          intro: `
            <p>Python has handy commands for lists: <code>sum()</code> adds them up, <code>len()</code> counts them, <code>max()</code> and <code>min()</code> find the biggest and smallest.</p>
            <pre>torque = [10, 12, 11]
print(sum(torque) / len(torque))   # 11.0</pre>
            ${why([
              ["sum(torque) / len(torque)", "the total divided by how many there are: that's an average. Each command works out its own brackets first."],
              ["len", "is short for <em>length</em>: how many items are in the list."],
              ["#", "anything after a hash on a line is a note for humans, even at the end of a line of code."],
            ])}
            <p><strong>Your task:</strong> store the average of <code>wob</code> in <code>average</code>, then print <code>Average WOB: 13.9 t</code> (rounded to 1 place) and <code>Max WOB: 15.8</code></p>`,
          starter: `wob = [12.5, 14.0, 13.2, 15.8]  # weight on bit, tonnes\n\naverage = ___\nprint("Average WOB:", round(average, 1), "t")\n# Print the maximum on the next line\n`,
          hints: [
            "An average is the total divided by how many there are.",
            "average = sum(wob) / len(wob)",
            'print("Max WOB:", max(wob))',
          ],
          solution: `wob = [12.5, 14.0, 13.2, 15.8]\naverage = sum(wob) / len(wob)\nprint("Average WOB:", round(average, 1), "t")\nprint("Max WOB:", max(wob))\n`,
          checks: [
            `assert isinstance(ns.get("average"), (int, float)) and abs(ns["average"] - 13.875) < 0.001, "average isn't right yet. Use sum(wob) divided by len(wob)."`,
            `assert "Average WOB: 13.9 t" in lines, "Print the average like this: Average WOB: 13.9 t"`,
            `assert "Max WOB: 15.8" in lines, "Nearly there. Now print: Max WOB: 15.8 using max(wob)."`,
          ],
        },
        {
          id: "m03-e04-while",
          title: "Tripping out of the hole",
          concepts: ["while", "loops", "counters"],
          difficulty: 3,
          intro: `
            <p>A <code>while</code> loop keeps going <em>as long as</em> something is true. Something inside it must change, or it never stops. (If that happens, press <strong>Stop</strong>.)</p>
            <pre>fuel = 3
while fuel &gt; 0:
    print("Running, fuel left:", fuel)
    fuel = fuel - 1</pre>
            ${why([
              ["fuel = fuel - 1", "work out the right side first (fuel minus 1), then store it back in <code>fuel</code>. That's how you count down."],
              ["while … :", "the colon and indented lines work just like <code>if</code>, except the block repeats."],
            ])}
            <p><strong>Your task:</strong> each stand pulled raises the bit 30 m. Count how many stands it takes to get from 120 m to the surface. Add 1 to <code>stands</code> each time round, then print <code>Stands pulled: 4</code></p>`,
          starter: `depth = 120\nstands = 0\n\nwhile depth > 0:\n    depth = depth - 30\n    # add 1 to stands here\n\nprint("Stands pulled:", stands)\n`,
          hints: [
            "Counting up works like counting down, but with a plus.",
            "Make sure the new line has the same 4-space indent as depth = depth - 30.",
            "    stands = stands + 1",
          ],
          solution: `depth = 120\nstands = 0\nwhile depth > 0:\n    depth = depth - 30\n    stands = stands + 1\nprint("Stands pulled:", stands)\n`,
          checks: [
            `assert ns.get("stands") == 4, f"stands ended up as {ns.get('stands')!r}, but it should be 4. Add 1 to stands inside the loop."`,
            `assert "Stands pulled: 4" in lines, "Print the result like this: Stands pulled: 4"`,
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
            <pre>def psi_to_bar(psi):
    return psi * 0.0689476

print(psi_to_bar(3000))   # 206.84…</pre>
            ${why([
              ["def", "short for <em>define</em>. It creates the function but doesn't run it yet."],
              ["(psi)", "the brackets hold the <em>parameter</em>: a name for whatever value gets passed in when the function is used."],
              [":", "and the indent: the indented lines are the function's body."],
              ["return", "hands the answer back to whoever called the function. <code>print</code> only shows it on screen; <code>return</code> lets other code use it."],
            ])}
            <p><strong>Your task:</strong> finish <code>ft_to_m</code> so it <em>returns</em> the length in metres (feet × 0.3048).</p>`,
          starter: `def ft_to_m(feet):\n    # return the length in metres\n    pass\n\nprint(ft_to_m(1000))\n`,
          hints: [
            "Replace pass with a return line.",
            "Use the parameter name, feet, in your sum.",
            "    return feet * 0.3048",
          ],
          solution: `def ft_to_m(feet):\n    return feet * 0.3048\n\nprint(ft_to_m(1000))\n`,
          checks: [
            `assert callable(ns.get("ft_to_m")), "Keep the function called ft_to_m."`,
            `assert ns["ft_to_m"](1000) is not None, "ft_to_m gives back nothing. Use return, not print, inside the function."`,
            `assert abs(ns["ft_to_m"](1000) - 304.8) < 1e-6 and abs(ns["ft_to_m"](10) - 3.048) < 1e-6, "ft_to_m returns the wrong number. It should be feet * 0.3048."`,
          ],
        },
        {
          id: "m04-e02-gas-status",
          title: "Gas level checker",
          concepts: ["functions", "return", "if", "elif"],
          difficulty: 3,
          intro: `
            <p>Functions can make decisions and return different answers.</p>
            <pre>def tank_status(level):
    if level &lt; 20:
        return "Refill"
    return "OK"</pre>
            ${why([
              ["8 spaces", "lines inside an <code>if</code> that's inside a function are indented twice: once for the function, once for the <code>if</code>."],
              ["return", "stops the function straight away. That's why the last <code>return \"OK\"</code> only happens when the <code>if</code> didn't."],
            ])}
            <p><strong>Your task:</strong> finish <code>gas_status(percent)</code> so it returns <code>"Normal"</code> below 1, <code>"Raised"</code> from 1 up to (not including) 5, and <code>"High"</code> at 5 or more.</p>`,
          starter: `def gas_status(percent):\n    if percent < 1:\n        return "Normal"\n    # add the other two levels\n\nprint(gas_status(0.4))\nprint(gas_status(3))\nprint(gas_status(7))\n`,
          hints: [
            "Add elif percent < 5: and return \"Raised\" under it.",
            "Then add else: and return \"High\".",
            '    elif percent < 5:\n        return "Raised"\n    else:\n        return "High"',
          ],
          solution: `def gas_status(percent):\n    if percent < 1:\n        return "Normal"\n    elif percent < 5:\n        return "Raised"\n    else:\n        return "High"\n\nprint(gas_status(0.4))\nprint(gas_status(3))\nprint(gas_status(7))\n`,
          checks: [
            `assert callable(ns.get("gas_status")), "Keep the function called gas_status."`,
            `for value, want in [(0.4, "Normal"), (3, "Raised"), (7, "High"), (1, "Raised"), (5, "High")]:
    got = ns["gas_status"](value)
    assert got == want, f"gas_status({value}) gave {got!r}, but it should be {want!r}."`,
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
          title: "Split a data line",
          concepts: ["strings", "split", "lists", "indexing"],
          difficulty: 3,
          intro: `
            <p>Data often arrives as one line of text. <code>.split(",")</code> cuts it at every comma and gives you a list of pieces.</p>
            <pre>reading = "pump1,120"
parts = reading.split(",")
print(parts)      # ['pump1', '120']
print(parts[0])   # pump1</pre>
            ${why([
              [".split", "the dot means \"use a command that belongs to this value\". Text has lots of its own commands, like <code>.split</code>, <code>.upper</code> and <code>.strip</code>."],
              ['(",")', "what to cut at. Here, a comma (in quotes, because it's text)."],
              ["parts[0]", "square brackets after a list pick one item by position. Positions start at <strong>0</strong>, so <code>[0]</code> is the first and <code>[1]</code> the second."],
            ])}
            <p><strong>Your task:</strong> split <code>line</code> and store the first piece in <code>item</code> and the second in <code>value</code>. Then print <code>Item 0108 = 2500.5</code></p>`,
          starter: `line = "0108,2500.5"\n\nparts = ___\nitem = ___\nvalue = ___\nprint("Item", item, "=", value)\n`,
          hints: [
            'parts = line.split(",")',
            "The first piece is parts[0] and the second is parts[1].",
            'item = parts[0]\nvalue = parts[1]',
          ],
          solution: `line = "0108,2500.5"\nparts = line.split(",")\nitem = parts[0]\nvalue = parts[1]\nprint("Item", item, "=", value)\n`,
          checks: [
            `assert ns.get("item") == "0108", f"item is {ns.get('item')!r}, but it should be '0108'. Remember the first piece is [0]."`,
            `assert ns.get("value") == "2500.5", f"value is {ns.get('value')!r}, but it should be '2500.5'."`,
            `assert "Item 0108 = 2500.5" in lines, "Print it like this: Item 0108 = 2500.5"`,
          ],
        },
        {
          id: "m05-e02-slice-float",
          title: "Slice text and make numbers",
          concepts: ["strings", "slicing", "float", "types"],
          difficulty: 3,
          intro: `
            <p>WITS lines have no comma: the first 4 characters are the item code and the rest is the value, like <code>01082500.5</code>. Cut text by position with a <strong>slice</strong>.</p>
            <pre>tag = "PT-101"
print(tag[:2])    # PT
print(tag[3:])    # 101</pre>
            <p>Text that looks like a number is still text. <code>float()</code> turns it into a real number you can do maths with.</p>
            ${why([
              ["[:4]", "a slice: from the start up to (not including) position 4. That's the first 4 characters."],
              ["[4:]", "from position 4 to the end. The colon means \"up to\" or \"from\"; leave a side empty to mean the start or the end."],
              ["float( )", "a <em>float</em> is a number with a decimal point. <code>int()</code> is for whole numbers. <code>\"2500.5\" + 10</code> is an error; <code>float(\"2500.5\") + 10</code> is 2510.5."],
            ])}
            <p><strong>Your task:</strong> set <code>item</code> to the first 4 characters and <code>value</code> to the rest as a number. Then print <code>0108 2510.5</code> (the value plus 10).</p>`,
          starter: `raw = "01082500.5"\n\nitem = raw[:2]\nvalue = raw[4:]\nprint(item, value + 10)\n`,
          hints: [
            "The item code is 4 characters long, so the slice should be [:4].",
            "Wrap the second slice in float( ) so you can add to it.",
            "item = raw[:4]\nvalue = float(raw[4:])",
          ],
          solution: `raw = "01082500.5"\nitem = raw[:4]\nvalue = float(raw[4:])\nprint(item, value + 10)\n`,
          checks: [
            `assert ns.get("item") == "0108", f"item is {ns.get('item')!r}, but it should be the first 4 characters: '0108'."`,
            `assert isinstance(ns.get("value"), float), "value is still text. Wrap the slice in float( ) to make it a number."`,
            `assert ns["value"] == 2500.5, f"value is {ns['value']!r}, but it should be 2500.5."`,
            `assert "0108 2510.5" in lines, "Print the item and the value plus 10: 0108 2510.5"`,
          ],
        },
        {
          id: "m05-e03-dictionaries",
          title: "Look up WITS item names",
          concepts: ["dictionaries", "lookup", "len"],
          difficulty: 3,
          intro: `
            <p>A <strong>dictionary</strong> pairs a <em>key</em> with a <em>value</em>, like a real dictionary pairs a word with its meaning. It's perfect for turning WITS codes into names.</p>
            <pre>units = {"0108": "m", "0114": "t"}
print(units["0114"])     # t
units["0113"] = "m/h"   # add a new pair</pre>
            ${why([
              ["{ }", "curly brackets make a dictionary. (In an f-string they mean something else: a gap to fill.)"],
              [":", "inside a dictionary, the colon links each key to its value: <code>key: value</code>."],
              ['["0114"]', "square brackets after a dictionary look up a key, just as they pick a position in a list."],
              ['"0108"', "the codes are in quotes because they're labels, not amounts. As a number, 0108 would lose its leading 0."],
            ])}
            <p><strong>Your task:</strong> print the name for code <code>"0110"</code>, add <code>"0114"</code> with the name <code>"Hook load"</code>, then print how many items <code>names</code> has (it should be 4).</p>`,
          starter: `names = {"0108": "Bit depth", "0110": "Hole depth", "0113": "ROP"}\n\n# 1. print the name for 0110\n# 2. add 0114: Hook load\n# 3. print how many items there are\n`,
          hints: [
            'print(names["0110"])',
            'names["0114"] = "Hook load"',
            "print(len(names))",
          ],
          solution: `names = {"0108": "Bit depth", "0110": "Hole depth", "0113": "ROP"}\nprint(names["0110"])\nnames["0114"] = "Hook load"\nprint(len(names))\n`,
          checks: [
            `assert "Hole depth" in lines, 'Print the name for code "0110". It should show: Hole depth'`,
            `assert isinstance(ns.get("names"), dict) and ns["names"].get("0114") == "Hook load", 'Add the new pair with names["0114"] = "Hook load"'`,
            `assert "4" in lines, "Finally, print len(names). It should be 4."`,
          ],
        },
        {
          id: "m05-e04-read-file",
          title: "Read readings from a file",
          concepts: ["files", "open", "with", "loops", "float"],
          difficulty: 4,
          files: { "depths.txt": SAMPLE_DEPTHS },
          intro: `
            <p>Real data lives in files. This exercise comes with a file called <code>depths.txt</code>, one reading per line:</p>
            <pre>${SAMPLE_DEPTHS.trim()}</pre>
            <p>Open it and loop through its lines:</p>
            <pre>with open("depths.txt") as f:
    for line in f:
        print(line.strip())</pre>
            ${why([
              ["with … as f:", "opens the file and calls it <code>f</code> inside the block. When the block ends, Python closes the file for you."],
              ['open("depths.txt")', "the file name is text, so it's in quotes."],
              [".strip()", "each line ends with an invisible new-line character. <code>.strip()</code> trims it off."],
              ["deepest = 0", "set a starting value <em>before</em> the loop, then update it inside. That's how you keep track of the biggest so far."],
            ])}
            <p><strong>Your task:</strong> read every depth from the file, turn each into a number, and print <code>Deepest: 2502.6</code> at the end. Don't type the numbers in yourself: the check swaps in a different file to make sure your code really reads it.</p>`,
          starter: `deepest = 0\n\nwith open("depths.txt") as f:\n    for line in f:\n        depth = line.strip()\n        # if this depth is bigger than deepest, store it in deepest\n\nprint("Deepest:", deepest)\n`,
          hints: [
            "Turn each line into a number with float( ).",
            "Inside the loop: if depth > deepest:  then  deepest = depth",
            "        depth = float(line.strip())\n        if depth > deepest:\n            deepest = depth",
          ],
          solution: `deepest = 0\nwith open("depths.txt") as f:\n    for line in f:\n        depth = float(line.strip())\n        if depth > deepest:\n            deepest = depth\nprint("Deepest:", deepest)\n`,
          checks: [
            `assert "Deepest: 2502.6" in lines, "The output should end with: Deepest: 2502.6"`,
            `other = rerun(code, {"depths.txt": "1200.0\\n3100.5\\n900.25\\n"})
assert "Deepest: 3100.5" in other, "With a different file your code didn't find the deepest reading. Make sure it reads the numbers from the file."`,
          ],
        },
      ],
    },
    // ------------------------------------------------------------------
    {
      id: "m06-wits",
      title: "6. Reading WITS data",
      exercises: [
        {
          id: "m06-e01-parse-line",
          title: "A WITS line parser",
          concepts: ["wits", "functions", "slicing", "float", "tuples"],
          difficulty: 4,
          intro: `
            <p>Put what you learned together: a function that takes one WITS line and returns the item code and the value.</p>
            <pre>def split_tag(tag):
    return tag[:2], tag[3:]

area, number = split_tag("PT-101")</pre>
            ${why([
              ["return a, b", "a comma lets a function hand back two things at once (Python calls the pair a <em>tuple</em>)."],
              ["area, number = …", "and a comma on the left catches both, in order."],
              ["01082500.5", "WITS item <code>0108</code> means record 01, item 08: bit depth. The value follows straight after the 4-digit code."],
            ])}
            <p><strong>Your task:</strong> finish <code>parse_wits_line(line)</code> so it returns the 4-digit code as text and the value as a number. <code>parse_wits_line("011325.3")</code> should give <code>("0113", 25.3)</code>. Real WITS lines can end with invisible new-line characters, so strip them first.</p>`,
          starter: `def parse_wits_line(line):\n    line = line.strip()\n    # return the code and the value\n\nprint(parse_wits_line("01082500.5"))\nprint(parse_wits_line("011325.3"))\n`,
          hints: [
            "The code is line[:4] and the value is line[4:].",
            "The value needs float( ) around it.",
            "    return line[:4], float(line[4:])",
          ],
          solution: `def parse_wits_line(line):\n    line = line.strip()\n    return line[:4], float(line[4:])\n\nprint(parse_wits_line("01082500.5"))\nprint(parse_wits_line("011325.3"))\n`,
          checks: [
            `assert callable(ns.get("parse_wits_line")), "Keep the function called parse_wits_line."`,
            `got = ns["parse_wits_line"]("011325.3")
assert got is not None, "parse_wits_line gives back nothing. Add a return line."
assert tuple(got) == ("0113", 25.3), f'parse_wits_line("011325.3") gave {got!r}, but it should be ("0113", 25.3).'`,
            `got = ns["parse_wits_line"]("0114182.4\\r\\n")
assert tuple(got) == ("0114", 182.4), "It doesn't work when the line ends with new-line characters. Strip the line first."`,
          ],
        },
        {
          id: "m06-e02-read-record",
          title: "Read a whole WITS record",
          concepts: ["wits", "files", "dictionaries", "loops", "if"],
          difficulty: 5,
          files: { "wits_record.txt": SAMPLE_WITS },
          intro: `
            <p>A WITS Level 0 record starts with <code>&amp;&amp;</code>, ends with <code>!!</code>, and has one item per line in between. Here's <code>wits_record.txt</code>:</p>
            <pre>${SAMPLE_WITS.trim().replace(/&/g, "&amp;")}</pre>
            <p>0108 bit depth · 0110 hole depth · 0113 rate of penetration · 0114 hook load</p>
            ${why([
              ["readings = {}", "empty curly brackets make an empty dictionary, ready to fill in the loop."],
              ['if line in ("&amp;&amp;", "!!"):', "<code>in</code> checks whether a value is one of a group. The round brackets here hold the group."],
              ["continue", "skips the rest of the loop for this line and moves on to the next one."],
              ['readings[code] = value', "stores each value under its WITS code, so <code>readings[\"0108\"]</code> gives the bit depth."],
            ])}
            <p><strong>Your task:</strong> read the file into the dictionary <code>readings</code> (codes as text, values as numbers), skipping the start and end lines. Then print <code>Bit depth: 2500.5</code> and <code>ROP: 25.3</code></p>`,
          starter: `readings = {}\n\nwith open("wits_record.txt") as f:\n    for line in f:\n        line = line.strip()\n        if line in ("&&", "!!"):\n            continue\n        # split the line into code and value, and store it in readings\n\nprint("Bit depth:", readings["0108"])\nprint("ROP:", readings["0113"])\n`,
          hints: [
            "Use the same slices as your parser: line[:4] and line[4:].",
            "code = line[:4]\nvalue = float(line[4:])",
            "        readings[line[:4]] = float(line[4:])",
          ],
          solution: `readings = {}\nwith open("wits_record.txt") as f:\n    for line in f:\n        line = line.strip()\n        if line in ("&&", "!!"):\n            continue\n        readings[line[:4]] = float(line[4:])\n\nprint("Bit depth:", readings["0108"])\nprint("ROP:", readings["0113"])\n`,
          checks: [
            `assert isinstance(ns.get("readings"), dict) and len(ns["readings"]) > 0, "readings is still empty. Store each line's value in it inside the loop."`,
            `want = {"0108": 2500.5, "0110": 2510.0, "0113": 25.3, "0114": 182.4}
assert ns["readings"] == want, f"readings should be {want}, but it's {ns['readings']!r}. Codes are text; values are numbers."`,
            `assert "Bit depth: 2500.5" in lines and "ROP: 25.3" in lines, "Print the bit depth and ROP like this: Bit depth: 2500.5 and ROP: 25.3"`,
            `other = rerun(code, {"wits_record.txt": "&&\\n01083001.0\\n011312.5\\n!!\\n"})
assert "Bit depth: 3001.0" in other and "ROP: 12.5" in other, "With a different record your code didn't print the new values. Make sure it reads everything from the file."`,
          ],
        },
      ],
    },
  ],
};

export function allExercises() {
  return course.modules.flatMap((m) => m.exercises.map((e) => ({ ...e, moduleId: m.id, moduleTitle: m.title })));
}
