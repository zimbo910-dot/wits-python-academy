// Course content. Step 3 of the plan adds the full lesson set here.
// Licensed under the Apache License, Version 2.0.
//
// Exercise fields:
//   id          stable id; progress is stored against it, so never rename one
//   title       short name shown in the list
//   concepts    tags the adaptive pacing (step 2) will use, e.g. ["print", "strings"]
//   difficulty  1 (easiest) to 5
//   intro       HTML shown above the editor
//   starter     code the editor starts with
//   stdin       optional text fed to input(), one line per input() call
//   hints       shown one at a time when the learner asks
//   solution    a working answer (used by tests, shown only after passing)
//   checks      Python snippets run after the learner's code. Each one gets
//               `output` (everything printed), `lines` (output split into lines)
//               and `ns` (the learner's variables), and uses `assert` with a
//               friendly message to say what is missing.

export const course = {
  id: "wits-python-academy",
  title: "WITS Python Academy",
  modules: [
    {
      id: "m01-first-steps",
      title: "First steps",
      exercises: [
        {
          id: "m01-e01-hello-rig",
          title: "Say hello to the rig",
          concepts: ["print", "strings"],
          difficulty: 1,
          intro: `
            <p><code>print()</code> shows text on the screen. Text goes inside quotes, like <code>"this"</code>.</p>
            <pre>print("Good morning")</pre>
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
      ],
    },
  ],
};

export function allExercises() {
  return course.modules.flatMap((m) => m.exercises.map((e) => ({ ...e, moduleId: m.id, moduleTitle: m.title })));
}
