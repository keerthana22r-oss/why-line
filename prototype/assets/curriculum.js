/* GENERATED FILE — do not edit.
   Lessons, code samples and checks come from content/concepts/*.yaml and
   content/languages.yaml. Rebuild with:
       cd app && .venv/bin/python manage.py build_curriculum
*/

window.WHYLINE_CURRICULUM = {
  classes: [
    {
      id: "start",
      n: 1,
      short: "First program",
      title: "Your first program",
      kicker: "Hello, world",
      minutes: 2,
      goal: "One line that puts text on the screen — and what that line actually asks the computer to do.",
      teach: [
        "Every course starts here, because a program is only useful once it produces something you can see. In every language on this site, one short line is enough: you hand a piece of text to a built-in command that prints it.",
        "You are not expected to memorise the line. Read it out loud: this language prints this text. Everything after today builds on that one habit — know what each line does before you add the next one.",
      ],
      trap: {
        claim: "“It printed, so I understand the language.”",
        explain: "One line proves your tools work. It does not prove you can program. The thinking starts with the next class, where a value has to be named and changed.",
      },
      tryIt: "Change the text inside the quotes and predict the output before you run it. Then break it on purpose — delete a closing quote — and read the error message. Errors are the language talking to you, not a verdict on you.",
      check: {
        q: "It prints Hello, world. Which sentence is the most accurate about what you now know?",
        code: ["print(\"Hello, world\")"],
        options: [
          {
            label: "The tool works, and I can predict what this line does.",
            correct: true,
            why: "That is all one line can prove: the command exists, it reaches the screen, and your prediction matched. Every later class adds a claim you can test the same way.",
          },
          {
            label: "I know the language now — the rest is just more commands.",
            why: "You have seen one built-in command, one string and one pair of quotes. Syntax is the rules for statements, blocks, types and errors, and none of those appeared here. Printing is the first step of the course, not a summary of it.",
          },
          {
            label: "I know the syntax, because it ran without an error.",
            why: "No error means this one line followed the rules it touched. It says nothing about variables, conditions or functions — each has rules you have not met yet. A clean run is evidence about one statement, not a certificate for the language.",
          },
          {
            label: "Not much — a real program needs setup I haven't seen.",
            why: "This is a complete program. It has everything the computer needs to run it: one statement, executed in order, producing output. The next class does not add missing setup; it adds a value with a name.",
          },
        ],
        takeaway: "One line proves the tool works. Understanding starts when you can predict what a change will do.",
        unsure: {
          label: "Not sure yet",
          blocks: [
            {
              title: "Start here",
              text: "Read the line out loud as: this language prints this text. Nothing else happens yet.",
            },
            {
              title: "Then check",
              text: "Name the one rule this line used, then name a rule it did not touch.",
            },
          ],
        },
        codeBy: {
          ada: [
            "with Ada.Text_IO;",
            "",
            "procedure Hello is",
            "begin",
            "   Ada.Text_IO.Put_Line(\"Hello, world\");",
            "end Hello;",
          ],
          assembly: [
            "; x86-64 Linux, assembled with nasm",
            "global _start",
            "section .text",
            "_start:",
            "    mov rax, 1          ; write",
            "    mov rdi, 1          ; stdout",
            "    mov rsi, message",
            "    mov rdx, 13         ; byte count",
            "    syscall",
            "    mov rax, 60         ; exit",
            "    xor rdi, rdi",
            "    syscall",
            "section .data",
            "message: db \"Hello, world\", 10",
          ],
          bash: ["echo \"Hello, world\""],
          c: ["#include <stdio.h>", "", "int main(void) {", "    puts(\"Hello, world\");", "    return 0;", "}"],
          csharp: [
            "using System;",
            "",
            "class Program {",
            "    static void Main() {",
            "        Console.WriteLine(\"Hello, world\");",
            "    }",
            "}",
          ],
          cpp: ["#include <iostream>", "", "int main() {", "    std::cout << \"Hello, world\\n\";", "}"],
          cobol: [
            "IDENTIFICATION DIVISION.",
            "PROGRAM-ID. HELLO.",
            "PROCEDURE DIVISION.",
            "    DISPLAY \"Hello, world\".",
            "    STOP RUN.",
          ],
          clojure: ["(println \"Hello, world\")"],
          crystal: ["puts \"Hello, world\""],
          dart: ["void main() {", "  print('Hello, world');", "}"],
          elixir: ["IO.puts(\"Hello, world\")"],
          erlang: ["-module(hello).", "-export([main/0]).", "", "main() ->", "    io:format(\"Hello, world~n\")."],
          fsharp: ["printfn \"Hello, world\""],
          fortran: ["program hello", "  implicit none", "  print *, \"Hello, world\"", "end program hello"],
          go: [
            "package main",
            "",
            "import \"fmt\"",
            "",
            "func main() {",
            "    fmt.Println(\"Hello, world\")",
            "}",
          ],
          groovy: ["println \"Hello, world\""],
          haskell: ["main :: IO ()", "main = putStrLn \"Hello, world\""],
          java: [
            "public class Main {",
            "    public static void main(String[] args) {",
            "        System.out.println(\"Hello, world\");",
            "    }",
            "}",
          ],
          javascript: ["console.log(\"Hello, world\");"],
          julia: ["println(\"Hello, world\")"],
          kotlin: ["fun main() {", "    println(\"Hello, world\")", "}"],
          lua: ["print(\"Hello, world\")"],
          matlab: ["disp(\"Hello, world\")"],
          nim: ["echo \"Hello, world\""],
          ocaml: ["print_endline \"Hello, world\""],
          objectivec: [
            "#import <Foundation/Foundation.h>",
            "",
            "int main() {",
            "    printf(\"Hello, world\\n\");",
            "    return 0;",
            "}",
          ],
          php: ["<?php", "echo \"Hello, world\\n\";"],
          perl: ["print \"Hello, world\\n\";"],
          powershell: ["Write-Output \"Hello, world\""],
          prolog: [":- initialization(main, main).", "", "main :-", "    writeln('Hello, world')."],
          r: ["cat(\"Hello, world\\n\")"],
          ruby: ["puts \"Hello, world\""],
          rust: ["fn main() {", "    println!(\"Hello, world\");", "}"],
          sql: ["SELECT 'Hello, world' AS greeting;"],
          scala: ["@main def hello() = println(\"Hello, world\")"],
          scheme: ["(display \"Hello, world\")", "(newline)"],
          solidity: [
            "pragma solidity ^0.8.0;",
            "",
            "contract Hello {",
            "    function greet() public pure returns (string memory) {",
            "        return \"Hello, world\";",
            "    }",
            "}",
          ],
          swift: ["print(\"Hello, world\")"],
          typescript: ["const greeting: string = \"Hello, world\";", "console.log(greeting);"],
          vbnet: [
            "Module Program",
            "    Sub Main()",
            "        Console.WriteLine(\"Hello, world\")",
            "    End Sub",
            "End Module",
          ],
          zig: [
            "const std = @import(\"std\");",
            "",
            "pub fn main() void {",
            "    std.debug.print(\"Hello, world\\n\", .{});",
            "}",
          ],
        },
      },
      terms: [
        ["program", "Instructions a computer runs in order."],
        ["statement", "One complete instruction."],
        ["string", "Text between quotes."],
        ["output", "What the program shows you."],
      ],
    },
    {
      id: "variables",
      n: 2,
      short: "Variables",
      title: "Variables and values",
      kicker: "Naming a value",
      minutes: 3,
      goal: "Attach a name to a value, change it safely, and stop reading = as an equation.",
      teach: [
        "A variable is a name attached to a value. In score = 10 the right side is evaluated first, then the name score is attached to the result. The name is a label, not an equation.",
        "A later score = 12 does not edit the number 10. It moves the name to a new value, and anything that reads score afterwards sees 12. The idea is identical in all 42 languages here; only the decoration around the name changes — a type, a keyword, or a dollar sign.",
      ],
      trap: {
        claim: "“x = x + 1 looks like an equation.”",
        explain: "It is not. It means: read the current value of x, add 1, attach the name x to the result. Assignment uses one equals sign; comparison uses two (or ===).",
      },
      tryIt: "Write three lines: points = 3, then points = points + 2, then points = points * 2. Predict the final value before running it. Then swap the order of the last two lines and predict again.",
      check: {
        q: "What is points after these three lines?",
        code: ["points = 3", "points = points + 2", "points = points * 2"],
        options: [
          {
            label: "10",
            correct: true,
            why: "3 becomes 5, then 5 becomes 10. Each line reads the value the line before it left, and nothing remembers 3 once the name has moved.",
          },
          {
            label: "7",
            why: "You read the three lines as one expression and multiplied before adding, the way 3 + 2 * 2 works. But these are three separate statements: the first stores 3, the second stores 5, and only then does the third read 5.",
          },
          {
            label: "6",
            why: "You applied only the last line to the original 3, as if the middle line had not happened. It did: by the time points * 2 runs, points is 5, so the result is 10.",
          },
          {
            label: "5",
            why: "You stopped after the middle line. The third line runs too, and it reads the 5 that the second line left behind.",
          },
        ],
        takeaway: "Read assignment one line at a time: evaluate the right side with the current value, then move the name.",
        unsure: {
          label: "Not sure yet",
          blocks: [
            {
              title: "Start here",
              text: "Write the value of points after each line on its own row. Do not combine the lines yet.",
            },
            {
              title: "Then check",
              text: "Compare the last row with your answer. The final row is the only one the question asks for.",
            },
          ],
        },
        codeBy: {
          csharp: ["int points = 3;", "points = points + 2;", "points = points * 2;"],
          cpp: ["int points = 3;", "points = points + 2;", "points = points * 2;"],
          go: ["points := 3", "points = points + 2", "points = points * 2"],
          java: ["int points = 3;", "points = points + 2;", "points = points * 2;"],
          javascript: ["let points = 3;", "points = points + 2;", "points = points * 2;"],
          kotlin: ["var points = 3", "points = points + 2", "points = points * 2"],
          php: ["$points = 3;", "$points = $points + 2;", "$points = $points * 2;"],
          ruby: ["points = 3", "points = points + 2", "points = points * 2"],
          rust: ["let mut points = 3;", "points = points + 2;", "points = points * 2;"],
          swift: ["var points = 3", "points = points + 2", "points = points * 2"],
          typescript: ["let points: number = 3;", "points = points + 2;", "points = points * 2;"],
        },
      },
      deep: {
        href: "variables.html",
        label: "Variables and values — the longer primer",
      },
      terms: [
        ["variable", "A name that refers to a value."],
        ["assignment", "Attaching a name to the result on the right."],
        ["rebinding", "Pointing the same name at a new value."],
        ["comparison", "Asking whether two values are equal."],
      ],
    },
    {
      id: "decisions",
      n: 3,
      short: "Decisions",
      title: "Making decisions",
      kicker: "if, else and comparison",
      minutes: 3,
      goal: "Run a line only when a condition is true — and know which branch wins when several could.",
      teach: [
        "A condition is a question with a yes or no answer, such as score >= 60. If the answer is yes, the block under it runs; if not, the block is skipped entirely.",
        "Branches are exclusive and read top to bottom. The first test that answers yes wins, and every later branch is skipped — even if it would also have matched.",
      ],
      trap: {
        claim: "“else if is just a list of extra checks.”",
        explain: "Only one branch ever runs. If your first test is too broad, the more specific ones below it are dead code, and the bug looks like the wrong message rather than a wrong condition.",
      },
      tryIt: "Write a pass check: 60 or more prints pass, anything else prints try again. Then test the boundary value 60 itself, and 59. Boundary values are where conditions break.",
      check: {
        q: "score is 60. Which branch runs?",
        code: [
          "score = 60",
          "",
          "if score > 60:",
          "    print(\"A\")",
          "elif score > 50:",
          "    print(\"B\")",
          "else:",
          "    print(\"C\")",
        ],
        options: [
          {
            label: "B",
            correct: true,
            why: "60 > 60 is false, so A is skipped; 60 > 50 is true, so B runs and the chain stops. Change the first test to >= 60 and A runs instead — one character moves the boundary.",
          },
          {
            label: "A",
            why: "You read > 60 as “60 or more”. It is strictly greater: 60 > 60 is false. The comparison you meant is >=.",
          },
          {
            label: "C",
            why: "You treated else as “whenever the first test fails”, forgetting the test in between. else runs only after every earlier test has failed, and 60 > 50 succeeds.",
          },
          {
            label: "A and B",
            why: "You read the branches as independent checks that all run. They are one chain: the first true test runs its block, and every branch below it is skipped even if its test would also pass.",
          },
        ],
        takeaway: "In an if / else-if chain, order decides. The first true test wins and the rest are skipped.",
        unsure: {
          label: "Not sure yet",
          blocks: [
            {
              title: "Start here",
              text: "Test 60 against each condition in order, from the top, and stop at the first true one.",
            },
            {
              title: "Then check",
              text: "Compare the branch you stopped at with your answer. The branches below it never run.",
            },
          ],
        },
        codeBy: {
          csharp: [
            "int score = 60;",
            "",
            "if (score > 60) {",
            "    Console.WriteLine(\"A\");",
            "} else if (score > 50) {",
            "    Console.WriteLine(\"B\");",
            "} else {",
            "    Console.WriteLine(\"C\");",
            "}",
          ],
          cpp: [
            "int score = 60;",
            "",
            "if (score > 60) {",
            "    std::cout << \"A\\n\";",
            "} else if (score > 50) {",
            "    std::cout << \"B\\n\";",
            "} else {",
            "    std::cout << \"C\\n\";",
            "}",
          ],
          go: [
            "score := 60",
            "",
            "if score > 60 {",
            "    fmt.Println(\"A\")",
            "} else if score > 50 {",
            "    fmt.Println(\"B\")",
            "} else {",
            "    fmt.Println(\"C\")",
            "}",
          ],
          java: [
            "int score = 60;",
            "",
            "if (score > 60) {",
            "    System.out.println(\"A\");",
            "} else if (score > 50) {",
            "    System.out.println(\"B\");",
            "} else {",
            "    System.out.println(\"C\");",
            "}",
          ],
          javascript: [
            "const score = 60;",
            "",
            "if (score > 60) {",
            "  console.log(\"A\");",
            "} else if (score > 50) {",
            "  console.log(\"B\");",
            "} else {",
            "  console.log(\"C\");",
            "}",
          ],
          kotlin: [
            "val score = 60",
            "",
            "if (score > 60) {",
            "    println(\"A\")",
            "} else if (score > 50) {",
            "    println(\"B\")",
            "} else {",
            "    println(\"C\")",
            "}",
          ],
          php: [
            "$score = 60;",
            "",
            "if ($score > 60) {",
            "    echo \"A\\n\";",
            "} elseif ($score > 50) {",
            "    echo \"B\\n\";",
            "} else {",
            "    echo \"C\\n\";",
            "}",
          ],
          ruby: [
            "score = 60",
            "",
            "if score > 60",
            "  puts \"A\"",
            "elsif score > 50",
            "  puts \"B\"",
            "else",
            "  puts \"C\"",
            "end",
          ],
          rust: [
            "let score = 60;",
            "",
            "if score > 60 {",
            "    println!(\"A\");",
            "} else if score > 50 {",
            "    println!(\"B\");",
            "} else {",
            "    println!(\"C\");",
            "}",
          ],
          swift: [
            "let score = 60",
            "",
            "if score > 60 {",
            "    print(\"A\")",
            "} else if score > 50 {",
            "    print(\"B\")",
            "} else {",
            "    print(\"C\")",
            "}",
          ],
          typescript: [
            "const score: number = 60;",
            "",
            "if (score > 60) {",
            "  console.log(\"A\");",
            "} else if (score > 50) {",
            "  console.log(\"B\");",
            "} else {",
            "  console.log(\"C\");",
            "}",
          ],
        },
      },
      terms: [
        ["condition", "A question with a true or false answer."],
        ["boolean", "A value that is either true or false."],
        ["branch", "A block that runs only when its test passes."],
      ],
    },
    {
      id: "loops",
      n: 4,
      short: "Loops",
      title: "Loops and boundaries",
      kicker: "Repeat without one extra pass",
      minutes: 3,
      goal: "Repeat work the right number of times — the single most common beginner bug is one pass too many.",
      teach: [
        "A loop repeats a block while a condition holds, or once for each value in a range. The number you write as the end of that range is usually the first number that does not run.",
        "Before every pass the loop asks its question again. When the answer finally becomes no, the body is skipped and the program continues on the line after the loop. That is why a loop that “reaches 5” can still run only four times.",
      ],
      trap: {
        claim: "“It reaches 5, so it runs five times.”",
        explain: "Reaching a value is not running with it. The loop reaches 5 only to fail the check and exit. If you need five passes, the bound has to include 5 — and the way you write that differs by language.",
      },
      tryIt: "Add the numbers 1 to 4 with a loop and predict the total before you run it. Then change the bound to include 5 and predict again: the answer should grow by exactly 5, not by 6.",
      check: {
        q: "What is total, and how many passes ran?",
        code: ["total = 0", "for i in range(1, 5):", "    total += i", "", "print(total)"],
        options: [
          {
            label: "10, after four passes",
            correct: true,
            why: "i takes 1, 2, 3 and 4. The total is 1 + 2 + 3 + 4 = 10, and at 5 the test fails before the body runs.",
            blocks: [
              {
                title: "The model",
                text: "The stop value is the first value that fails the test, so the body never runs for it. With a step of one, passes = stop − start.",
              },
              {
                title: "Why it matters",
                text: "This is the same rule that makes a loop counting from zero produce exactly n values — the basis of index loops.",
              },
            ],
          },
          {
            label: "15, after five passes",
            why: "You counted 5 as a pass. The loop stops before 5: it asks about 5 only to fail and exit, so the body never adds it.",
            blocks: [
              {
                title: "The model",
                text: "A stop value is a boundary, not an included value: start is included, stop is not.",
              },
              {
                title: "See it",
                text: "Step the loop and watch the counter reach the stop value without the body running.",
                link: {
                  label: "Step the loop",
                  href: "lesson.html",
                },
              },
              {
                title: "A simpler case",
                text: "A loop from 0 up to 2 runs twice: 0 and 1. Raising the stop by one adds exactly one pass.",
              },
            ],
          },
          {
            label: "6, after three passes",
            why: "You stopped after 1 + 2 + 3. The test is i < 5, so 4 is still a pass; only 5 is excluded.",
            blocks: [
              {
                title: "The model",
                text: "Every value below the stop value passes the test; only the stop value itself fails it.",
              },
              {
                title: "See it",
                text: "Step to the last pass and pause when the counter is one below the stop value.",
                link: {
                  label: "Step the loop",
                  href: "lesson.html",
                },
              },
            ],
          },
          {
            label: "9, after three passes",
            why: "You added 2 + 3 + 4 and skipped the first value. The loop starts at 1, so the first pass adds 1.",
            blocks: [
              {
                title: "The model",
                text: "The start value is included. Being off by one at the start loses a whole pass, just as being off by one at the end adds one.",
              },
            ],
          },
        ],
        takeaway: "The stop value is the first value that fails. With a step of 1, passes = stop − start.",
        unsure: {
          label: "Not sure yet",
          blocks: [
            {
              title: "Start here",
              text: "Write the values the counter takes, one per line. Don't count yet — just list them.",
            },
            {
              title: "Then check",
              text: "Count the list. That number is how many times the body runs.",
            },
          ],
        },
        hints: [
          "Write the values the counter takes, in order, before you count the passes.",
          "The stop value is a boundary: the loop ends before it, not at it.",
          "Count the values in your list, then say what the test finds when the counter reaches the stop value.",
        ],
        solution: {
          note: "The count is stop − start and the stop value is never added, so the total is 10. Read the snippet above, then move the bound by one and predict the new total.",
        },
        codeBy: {
          csharp: [
            "int total = 0;",
            "for (int i = 1; i < 5; i++) {",
            "    total += i;",
            "}",
            "",
            "Console.WriteLine(total);",
          ],
          cpp: [
            "int total = 0;",
            "for (int i = 1; i < 5; ++i) {",
            "    total += i;",
            "}",
            "",
            "std::cout << total << \"\\n\";",
          ],
          go: ["total := 0", "for i := 1; i < 5; i++ {", "    total += i", "}", "", "fmt.Println(total)"],
          java: [
            "int total = 0;",
            "for (int i = 1; i < 5; i++) {",
            "    total += i;",
            "}",
            "",
            "System.out.println(total);",
          ],
          javascript: ["let total = 0;", "for (let i = 1; i < 5; i++) {", "  total += i;", "}", "", "console.log(total);"],
          kotlin: ["var total = 0", "for (i in 1 until 5) {", "    total += i", "}", "", "println(total)"],
          php: [
            "$total = 0;",
            "for ($i = 1; $i < 5; $i++) {",
            "    $total += $i;",
            "}",
            "",
            "echo $total, \"\\n\";",
          ],
          ruby: ["total = 0", "(1...5).each do |i|", "  total += i", "end", "", "puts total"],
          rust: ["let mut total = 0;", "for i in 1..5 {", "    total += i;", "}", "", "println!(\"{total}\");"],
          swift: ["var total = 0", "for i in 1..<5 {", "    total += i", "}", "", "print(total)"],
          typescript: [
            "let total: number = 0;",
            "for (let i = 1; i < 5; i++) {",
            "  total += i;",
            "}",
            "",
            "console.log(total);",
          ],
        },
      },
      deep: {
        href: "intro.html?concept=loops",
        label: "Range boundaries — the longer primer",
      },
      terms: [
        ["iteration", "One pass of the loop body."],
        ["bound", "The value where the loop stops."],
        ["off-by-one", "A result that is one pass or one item wrong."],
      ],
    },
    {
      id: "functions",
      n: 5,
      short: "Functions",
      title: "Functions and return values",
      kicker: "Package a step",
      minutes: 3,
      goal: "Give a block of work a name, send values in, and get one value back.",
      teach: [
        "A function is a named step you can reuse. The names in its definition are parameters — empty slots. The values you pass when you call it are arguments, and they fill those slots in order.",
        "A function can also hand one value back to whoever called it. That returned value can be stored, added to, or passed on. Printing and returning look similar on screen and behave completely differently in a program.",
      ],
      trap: {
        claim: "“It printed the answer, so the function returned it.”",
        explain: "Printing shows a value to a human. Returning hands it to the program. total = add(2, 3) only works if add returns; if it merely prints 5, total receives nothing usable.",
      },
      tryIt: "Write add(a, b) that returns a + b. Print add(2, 3), then print add(2, 3) + 1. The second only works because the value came back.",
      check: {
        q: "What is x after this runs?",
        code: ["def f():", "    print(7)", "", "x = f()"],
        options: [
          {
            label: "None",
            correct: true,
            why: "The function ran, printed 7 and finished without returning anything. In Python that path produces None; nothing was handed back to x.",
          },
          {
            label: "7",
            why: "You treated what appeared on screen as the value handed back. print writes to output and returns nothing, so the 7 went to the terminal and x received None.",
          },
          {
            label: "The program stops with an error",
            why: "The call did not fail — it printed. A function may end without return, and Python gives that path None. A missing return is an error in some languages, but there it is caught before the program runs, not at this line.",
          },
          {
            label: "0",
            why: "You assumed a missing return means zero. None means “no value”; 0 is a real number you could add to. Here x + 1 raises TypeError, which 0 would not.",
          },
        ],
        takeaway: "print talks to a human; return talks to the program. No return gives None — undefined, null or void elsewhere.",
        unsure: {
          label: "Not sure yet",
          blocks: [
            {
              title: "Start here",
              text: "Find the line that hands a value back. Printing is not the same as handing one back.",
            },
            {
              title: "Then check",
              text: "Read what the caller receives when the function ends without a return, then compare that with your answer.",
            },
          ],
        },
        shared: {
          q: "A function prints 7 and returns nothing. What does the code that called it receive?",
          note: "Reasoning only — this question and its feedback name no language. Printing and returning go to different places, and how a language spells “no value” (or whether it refuses the line) varies, so none of that is assumed here.",
          options: [
            {
              label: "No value: the 7 went to the screen, not back to the caller.",
              correct: true,
              why: "Output and return value travel to different places. The screen got the 7; the caller got nothing to store, add or print, which is why the next line cannot use the call as if it were a number.",
            },
            {
              label: "The 7, because printing it was the last thing the function did.",
              why: "You read what appeared on screen as the value that travels back. It does not: printing writes to the output, and the return value is the only thing the surrounding code ever sees.",
            },
            {
              label: "An error, because every function has to return something.",
              why: "The call itself is fine — the function ran and printed. What differs between languages is what the caller ends up holding and whether the assignment is even allowed; neither of those is the function failing.",
            },
            {
              label: "Zero, the default a function falls back to when it returns nothing.",
              why: "A missing value is not zero. Zero is a number you could add, compare or store; a function with no return supplies something the language treats as absent, and using it as a number is exactly the bug to watch for.",
            },
          ],
          takeaway: "Printing talks to a person; returning hands a value to the program. A function with no return hands back no value — how your language says that is its own business.",
          unsure: {
            label: "Not sure yet",
            blocks: [
              {
                title: "Start here",
                text: "Find the line that hands a value back. Printing is not the same as handing one back.",
              },
              {
                title: "Then check",
                text: "Read what the caller receives when the function ends without a return, then compare that with your answer.",
              },
            ],
          },
        },
        checkBy: {
          cpp: {
            q: "What happens when this runs?",
            code: ["void f() {", "    std::cout << 7 << \"\\n\";", "}", "", "int x = f();"],
            options: [
              {
                label: "It doesn't compile: a void function has no value to assign.",
                correct: true,
                why: "The compiler rejects a void call where a value belongs. The output never appears, because no program was built from this file.",
              },
              {
                label: "x is 7 — f() gave back what it printed.",
                why: "std::cout writes to the console and returns nothing, so the 7 travels to the screen only. Copying a void call into an int is a compile error, not a copy of what was printed.",
              },
              {
                label: "It compiles, and x holds whatever was in memory.",
                why: "Uninitialised memory is the worry for a bare int x on its own. Here the compiler never gets that far: it knows f() has no value and stops at the assignment.",
              },
              {
                label: "It compiles, and x is 0.",
                why: "C++ gives a local int no default, and it does not invent a zero for a void call either. The line is rejected before any of that could matter.",
              },
            ],
            takeaway: "A void function returns nothing. C++ refuses the assignment at compile time rather than guess a value.",
            unsure: {
              label: "Not sure yet",
              blocks: [
                {
                  title: "Start here",
                  text: "Find the line that hands a value back. Printing is not the same as handing one back.",
                },
                {
                  title: "Then check",
                  text: "Read what the caller receives when the function ends without a return, then compare that with your answer.",
                },
              ],
            },
          },
          csharp: {
            q: "What happens when this runs?",
            code: ["static void F() {", "    Console.WriteLine(7);", "}", "", "int x = F();"],
            options: [
              {
                label: "It doesn't compile: a void method has no value to give x.",
                correct: true,
                why: "Console.WriteLine finished and returned; F() hands nothing back, so the compiler reports that x cannot take void. The program never runs.",
              },
              {
                label: "x is 7 — F() gave back what it printed.",
                why: "Console.WriteLine writes to the console; it does not hand the text back. F() is void, so there is nothing for x to take — unlike a method that returns 7.",
              },
              {
                label: "x is 0 — int has a default value.",
                why: "The default for an int belongs to a field created without an assignment. x is being assigned from F(), and F() produces no value to convert, so compilation stops there.",
              },
              {
                label: "It runs and throws at that line.",
                why: "Nothing is thrown: the assignment is rejected before the program exists. A runtime exception would need the line to compile first.",
              },
            ],
            takeaway: "void means no value. Printing is a side effect, not a result — the compiler catches the mix-up for you.",
            unsure: {
              label: "Not sure yet",
              blocks: [
                {
                  title: "Start here",
                  text: "Find the line that hands a value back. Printing is not the same as handing one back.",
                },
                {
                  title: "Then check",
                  text: "Read what the caller receives when the function ends without a return, then compare that with your answer.",
                },
              ],
            },
          },
          go: {
            q: "What happens when this runs?",
            code: ["func f() {", "    fmt.Println(7)", "}", "", "x := f()"],
            options: [
              {
                label: "It doesn't compile: f() has no value to use.",
                correct: true,
                why: "The compiler reports that f() is used as a value. A function with no result in its signature cannot declare or assign a variable, so no program is built.",
              },
              {
                label: "It prints 7, and x is 7.",
                why: "fmt.Println writes to the console and returns nothing. f() therefore has no result, and := cannot declare x from it.",
              },
              {
                label: "It compiles and x is 0 — Go fills in the zero value.",
                why: "Zero values are for variables that are declared, as in var x int, not for a call that returns nothing. There is no result to fill, so the line is rejected.",
              },
              {
                label: "It compiles and x is nil.",
                why: "nil is the zero value for pointers, slices, maps, channels, functions and interfaces, and those still need a declared type. Here there is no result to name at all.",
              },
            ],
            takeaway: "A function with no results returns nothing — not 0, not nil. Go makes you state what comes back.",
            unsure: {
              label: "Not sure yet",
              blocks: [
                {
                  title: "Start here",
                  text: "Find the line that hands a value back. Printing is not the same as handing one back.",
                },
                {
                  title: "Then check",
                  text: "Read what the caller receives when the function ends without a return, then compare that with your answer.",
                },
              ],
            },
          },
          java: {
            q: "What happens when this runs?",
            code: ["static void f() {", "    System.out.println(7);", "}", "", "int x = f();"],
            options: [
              {
                label: "It doesn't compile: f() has no value to give x.",
                correct: true,
                why: "void says the method hands nothing back, and Java checks that while compiling. The System.out.println never runs, because the program is never built.",
              },
              {
                label: "x is 7 — f() gave back what it printed.",
                why: "Printing and returning are different channels. System.out.println writes to the console and hands back nothing; a void call has no value to store, which is exactly what the compiler reports.",
              },
              {
                label: "x is 0 — an int starts at 0.",
                why: "A field gets a default; a local variable must be assigned, and either way x is being given the result of a call. That result is nothing, not zero, so the assignment is rejected before a default could apply.",
              },
              {
                label: "It compiles, and x is null.",
                why: "null is a value for reference types, and int is a primitive that can never hold it. Underneath that, no value comes back from a void method for the compiler to convert.",
              },
            ],
            takeaway: "void means no value. print writes to the screen; nothing comes back, so the compiler stops you before the program runs.",
            unsure: {
              label: "Not sure yet",
              blocks: [
                {
                  title: "Start here",
                  text: "Find the line that hands a value back. Printing is not the same as handing one back.",
                },
                {
                  title: "Then check",
                  text: "Read what the caller receives when the function ends without a return, then compare that with your answer.",
                },
              ],
            },
          },
          javascript: {
            q: "What is x after this runs?",
            code: ["function f() {", "  console.log(7);", "}", "", "const x = f();"],
            options: [
              {
                label: "undefined — f() returned nothing",
                correct: true,
                why: "f ran, console.log wrote 7 and handed nothing on, and f ended without a return. A JavaScript function that reaches the end of its body gives undefined to whoever called it.",
              },
              {
                label: "7 — f() gave back what it printed",
                why: "You treated what appeared on screen as the value handed back. console.log writes to the terminal and returns nothing, so the 7 never reached x.",
              },
              {
                label: "It throws — you cannot store a function's result in a new name",
                why: "Storing a call's result is exactly what const is for. Nothing failed here: x is declared and given undefined, which is a perfectly legal value to hold.",
              },
              {
                label: "null",
                why: "undefined is what you get when nothing was ever given. null is a value someone writes on purpose to mean “no object here”. f returns neither — it simply falls off the end.",
              },
            ],
            takeaway: "console.log talks to a human; return talks to the program. No return gives undefined — not null, and never the printed text.",
            unsure: {
              label: "Not sure yet",
              blocks: [
                {
                  title: "Start here",
                  text: "Find the line that hands a value back. Printing is not the same as handing one back.",
                },
                {
                  title: "Then check",
                  text: "Read what the caller receives when the function ends without a return, then compare that with your answer.",
                },
              ],
            },
          },
          kotlin: {
            q: "What does the last line print?",
            code: ["fun f() {", "    println(7)", "}", "", "val x = f()", "println(x)"],
            options: [
              {
                label: "kotlin.Unit",
                correct: true,
                why: "A function with no return type returns Unit, and println shows its toString, kotlin.Unit. The 7 was printed inside f and never became the function's value.",
              },
              {
                label: "7 — x holds what f printed.",
                why: "println writes the text and returns Unit. f's body is a statement, not an expression to hand back, so its value is Unit — not the 7 it printed.",
              },
              {
                label: "Nothing compiles: a function with no return type has no value.",
                why: "Kotlin models no-value as Unit, a real object, so val x = f() is legal. The type for something that never returns is Nothing.",
              },
              {
                label: "null",
                why: "null exists only for nullable types such as Int? and String?, and Unit is not one. A function that declares no return type gives Unit, not null.",
              },
            ],
            takeaway: "Unit is Kotlin's no-value, and it is a real object. The printed 7 is not the call's result.",
            unsure: {
              label: "Not sure yet",
              blocks: [
                {
                  title: "Start here",
                  text: "Find the line that hands a value back. Printing is not the same as handing one back.",
                },
                {
                  title: "Then check",
                  text: "Read what the caller receives when the function ends without a return, then compare that with your answer.",
                },
              ],
            },
          },
          php: {
            q: "What is $x after this runs?",
            code: ["function f() {", "    echo 7, \"\\n\";", "}", "", "$x = f();"],
            options: [
              {
                label: "null — f() returned nothing",
                correct: true,
                why: "f ran, echo wrote 7 to the output, and the function ended without a return statement. PHP gives a function that falls off the end null.",
              },
              {
                label: "7 — f() gave back what it echoed",
                why: "echo writes to the output buffer and returns nothing, so the 7 went to the page and not to $x. Only return hands a value back to the caller.",
              },
              {
                label: "It throws an error",
                why: "Nothing here is an error in PHP. Calling a function that never returns is ordinary; the call simply evaluates to null and $x receives it.",
              },
              {
                label: "false",
                why: "false is a real boolean a function returns to report failure, and null is what a missing return gives you. Confusing the two is how a failed lookup and a missing return end up treated the same.",
              },
            ],
            takeaway: "echo talks to a human; return talks to the program. No return gives null — not false, and never the echoed text.",
            unsure: {
              label: "Not sure yet",
              blocks: [
                {
                  title: "Start here",
                  text: "Find the line that hands a value back. Printing is not the same as handing one back.",
                },
                {
                  title: "Then check",
                  text: "Read what the caller receives when the function ends without a return, then compare that with your answer.",
                },
              ],
            },
          },
          ruby: {
            q: "What is x after this runs?",
            code: ["def f", "  puts 7", "end", "", "x = f"],
            options: [
              {
                label: "nil — puts returns nil, and that is f's last expression",
                correct: true,
                why: "Ruby hands back the value of a method's last expression, and puts returns nil. The 7 went to the screen, and f's value is nil.",
              },
              {
                label: "7 — x holds what f printed",
                why: "You read the output as the return value. puts writes the 7 and returns nil, so the last expression of f is nil, not 7.",
              },
              {
                label: "It raises an error",
                why: "Assigning the result of a call always works in Ruby. f returns nil like any other value, so x is simply nil.",
              },
              {
                label: "false",
                why: "nil and false are both falsy, so they feel alike in an if. They are different values: false is an answer a method gives on purpose, while nil is what puts returns and what Ruby gives when there is nothing to hand back.",
              },
            ],
            takeaway: "Ruby returns the last expression; puts returns nil. Printing is not passing a value back.",
            unsure: {
              label: "Not sure yet",
              blocks: [
                {
                  title: "Start here",
                  text: "Find the line that hands a value back. Printing is not the same as handing one back.",
                },
                {
                  title: "Then check",
                  text: "Read what the caller receives when the function ends without a return, then compare that with your answer.",
                },
              ],
            },
          },
          rust: {
            q: "What does the last line print?",
            code: ["fn f() {", "    println!(\"7\");", "}", "", "let x = f();", "println!(\"{x:?}\");"],
            options: [
              {
                label: "() — f() returns the unit value.",
                correct: true,
                why: "A function with no -> returns (). The println! inside f wrote 7 and gave nothing back, so f() evaluates to unit, and {:?} prints it as ().",
              },
              {
                label: "7 — x holds what f printed.",
                why: "println! writes to the terminal and returns (). f's value comes from its body, and a block that ends in a statement with a semicolon produces unit, not the text it printed.",
              },
              {
                label: "Nothing compiles: a function with no return type has no value.",
                why: "No return type means the return type is (), which is a real value — a tuple with no fields. Rust lets you store it, which is why this line is legal.",
              },
              {
                label: "null — Rust uses null for a missing value.",
                why: "Rust has no null. A missing value is the unit type (), an actual value with no data, and that is what x holds.",
              },
            ],
            takeaway: "No return type means (), the unit value. Rust has no null — nothing is still something you can store.",
            unsure: {
              label: "Not sure yet",
              blocks: [
                {
                  title: "Start here",
                  text: "Find the line that hands a value back. Printing is not the same as handing one back.",
                },
                {
                  title: "Then check",
                  text: "Read what the caller receives when the function ends without a return, then compare that with your answer.",
                },
              ],
            },
          },
          swift: {
            q: "What does the last line print?",
            code: ["func f() {", "    print(7)", "}", "", "let x = f()", "print(x)"],
            options: [
              {
                label: "() — Void is the empty tuple.",
                correct: true,
                why: "A function with no return type returns Void, which is the empty tuple (). Printing it shows (). The 7 was written inside f and nothing came back.",
              },
              {
                label: "7 — x holds what f printed.",
                why: "print writes to the console; it does not return the text. f's body has no return, so its value is (), not 7.",
              },
              {
                label: "Nothing compiles: you cannot store a function that returns nothing.",
                why: "Void is a real type — the empty tuple — so let x = f() is legal. Storing it is fine; using it where an Int is expected is what fails.",
              },
              {
                label: "nil",
                why: "nil belongs to optionals such as Int? and String?. Here x is Void, not an optional, so there is nothing to be nil.",
              },
            ],
            takeaway: "Void is (), a real value. No return means no data — not nil, and never the printed text.",
            unsure: {
              label: "Not sure yet",
              blocks: [
                {
                  title: "Start here",
                  text: "Find the line that hands a value back. Printing is not the same as handing one back.",
                },
                {
                  title: "Then check",
                  text: "Read what the caller receives when the function ends without a return, then compare that with your answer.",
                },
              ],
            },
          },
          typescript: {
            q: "What happens when this runs?",
            code: ["function f(): number {", "  console.log(7);", "}", "", "const x: number = f();"],
            options: [
              {
                label: "It doesn't compile: f promises a number and returns nothing.",
                correct: true,
                why: "A return type is a contract: every path must produce a number, and this body has no return. The compiler reports that before the file runs, so the console.log never happens.",
              },
              {
                label: "x is 7 — f() handed back what it printed.",
                why: "console.log writes the 7 to the terminal. A return hands a value to the caller, and this function has none, which is what the compiler objects to.",
              },
              {
                label: "It compiles and x is undefined, the way JavaScript behaves.",
                why: "That is JavaScript after the types are erased. TypeScript checks first and sees a promised number that never comes back, so the mistake is caught at build time instead of becoming undefined at runtime.",
              },
              {
                label: "It compiles and x is 0 — number defaults to 0.",
                why: "JavaScript gives undefined when nothing is returned, never 0, and TypeScript's number type has no default value. The missing return is an error, not a zero.",
              },
            ],
            takeaway: "A return type is a promise the compiler checks. Printing is not returning, so a promised number has to come back.",
            unsure: {
              label: "Not sure yet",
              blocks: [
                {
                  title: "Start here",
                  text: "Find the line that hands a value back. Printing is not the same as handing one back.",
                },
                {
                  title: "Then check",
                  text: "Read what the caller receives when the function ends without a return, then compare that with your answer.",
                },
              ],
            },
          },
        },
      },
      terms: [
        ["parameter", "A named slot in a function definition."],
        ["argument", "A value passed into a call."],
        ["return", "Handing a value back to the caller."],
      ],
    },
    {
      id: "collections",
      n: 6,
      short: "Collections",
      title: "Collections",
      kicker: "Many values, one name",
      minutes: 3,
      goal: "Keep many values in one place, count them, and walk them in order without falling off the end.",
      teach: [
        "A list or array holds several values in order under one name. Positions are counted from 0, so the first item is at index 0 and the second at index 1.",
        "The count of items and the last index are never the same number: a three-item collection has indexes 0, 1 and 2, and a length of 3. Asking for index 3 is past the end — some languages stop you with an error, others quietly hand back an empty value.",
      ],
      trap: {
        claim: "“The last item is at the length.”",
        explain: "It is at length - 1. This is the same off-by-one as a loop bound, wearing different clothes, and it is the most common crash in beginner code.",
      },
      tryIt: "Make a collection of three scores. Print its length, print the last item, then ask for the item at index 3 and read what happens. The reaction differs by language, and knowing your language's reaction is the point.",
      check: {
        q: "The list has three items. Which index is the last, and what does scores[3] do?",
        code: ["scores = [10, 12, 9]"],
        options: [
          {
            label: "Index 2 is last; scores[3] raises IndexError",
            correct: true,
            why: "Indexes count 0, 1, 2 while the length counts 3 items. Index 3 is one past the end, and Python checks the bound and raises.",
          },
          {
            label: "Index 3 is last; scores[3] returns 9",
            why: "You used the length as the last index. Length is how many items there are; the last position is length − 1, because counting starts at 0.",
          },
          {
            label: "Index 2 is last; scores[3] returns None",
            why: "You expected Python to answer a missing index quietly, the way JavaScript gives undefined. Python raises IndexError instead — None would be a value the list actually holds, not a signal that you went past the end.",
          },
          {
            label: "Index 3 is last; scores[3] returns nothing",
            why: "Two mistakes at once: the last index is 2, and Python does not answer quietly — it raises. In a language without bounds checks the same error can read unrelated memory, which is why length − 1 matters beyond Python.",
          },
        ],
        takeaway: "Last index = length − 1. Asking at length is past the end; the language decides whether that is an error or silence.",
        unsure: {
          label: "Not sure yet",
          blocks: [
            {
              title: "Start here",
              text: "Write the three items with their positions, starting at 0. Do not reach for the length yet.",
            },
            {
              title: "Then check",
              text: "Compare the last position with the count, then ask what this language does one position past it.",
            },
          ],
        },
        shared: {
          q: "Three items sit at positions 0, 1 and 2. Which statement is true?",
          note: "Reasoning only — this question and its feedback name no language. Positions count from 0 everywhere, but what happens past the end differs: an error, an empty value, or an unchecked read. None of that is assumed here.",
          options: [
            {
              label: "Position 2 is last; asking for position 3 is past the end, whatever the language does next.",
              correct: true,
              why: "Counting starts at 0, so three items occupy positions 0, 1 and 2. Position 3 is not an item you stored: the position is wrong before the language reacts at all.",
            },
            {
              label: "Position 3 is last, because there are three items.",
              why: "You counted the items but read the count as a position. The count says how many there are; positions start at 0, so the last position is count − 1.",
            },
            {
              label: "Position 2 is last; asking for position 3 is safe, because the language returns an empty value instead of complaining.",
              why: "Silence is not safety. Some languages return an empty or default value, some raise an error and some read whatever memory comes next — in none of them is the value an item you stored, so the mistake resurfaces later, far from the line that caused it.",
            },
            {
              label: "Position 2 is last; asking for position 3 is caught before the program runs.",
              why: "A compiler can only reject a position when the size is known in advance. When the position is worked out at run time, any check — if the language makes one — happens while the program runs, or not at all.",
            },
          ],
          takeaway: "Last position = count − 1. Asking at the count is past the end; how the language reacts differs, and none of those reactions makes the position right.",
          unsure: {
            label: "Not sure yet",
            blocks: [
              {
                title: "Start here",
                text: "Write the three items with their positions, starting at 0. Do not reach for the length yet.",
              },
              {
                title: "Then check",
                text: "Compare the last position with the count, then ask what this language does one position past it.",
              },
            ],
          },
        },
        checkBy: {
          cpp: {
            q: "The vector has three items. Which index is last, and what does scores[3] do?",
            code: ["std::vector<int> scores = {10, 12, 9};"],
            options: [
              {
                label: "Index 2 is last; scores[3] is undefined behaviour",
                correct: true,
                why: "Indexes run 0 to size() − 1, so the last one is 2. operator[] does no bounds check: index 3 reads past the three elements, and the standard makes no promise about what you get.",
              },
              {
                label: "Index 3 is last; scores[3] returns 9",
                why: "You used the size as the last position. size() counts 3 items; the last position is size() − 1, which is 2.",
              },
              {
                label: "Index 2 is last; scores[3] throws an out-of-range error",
                why: "That is scores.at(3), which does check and throws std::out_of_range. Bracket access is the unchecked one — the same line with [] gives no error at all, which is exactly why the bug is hard to find.",
              },
              {
                label: "Index 3 is last; scores[3] is undefined behaviour",
                why: "You have the danger right and the position wrong. The vector holds three items, so the last index is 2; index 3 is already past the end before anything undefined happens.",
              },
            ],
            takeaway: "Last index = size() − 1. With [] going past the end is undefined behaviour; .at() checks and throws.",
            unsure: {
              label: "Not sure yet",
              blocks: [
                {
                  title: "Start here",
                  text: "Write the three items with their positions, starting at 0. Do not reach for the length yet.",
                },
                {
                  title: "Then check",
                  text: "Compare the last position with the count, then ask what this language does one position past it.",
                },
              ],
            },
          },
          csharp: {
            q: "The array has three items. Which index is last, and what does scores[3] do?",
            code: ["int[] scores = {10, 12, 9};"],
            options: [
              {
                label: "Index 2 is last; scores[3] throws IndexOutOfRangeException",
                correct: true,
                why: "Indexes run from 0 to Length − 1, so the last one is 2. The runtime checks every array read against Length and throws before any value is produced.",
              },
              {
                label: "Index 3 is last; scores[3] returns 9",
                why: "You used the Length as the last position. Length counts 3 items; the positions are 0, 1 and 2, so index 3 is one past the end.",
              },
              {
                label: "Index 2 is last; scores[3] returns 0",
                why: "You expected the default value. 0 is what a newly created int[] holds in elements you never set; a read past the end is checked and throws instead of returning anything.",
              },
              {
                label: "Index 2 is last; scores[3] does not compile",
                why: "Half right, and the wrong kind of error. The last index is 2, but the compiler does not know the array's length here — the check happens at run time and throws IndexOutOfRangeException.",
              },
            ],
            takeaway: "Last index = Length − 1. C# checks every array read, so index 3 throws instead of returning 0.",
            unsure: {
              label: "Not sure yet",
              blocks: [
                {
                  title: "Start here",
                  text: "Write the three items with their positions, starting at 0. Do not reach for the length yet.",
                },
                {
                  title: "Then check",
                  text: "Compare the last position with the count, then ask what this language does one position past it.",
                },
              ],
            },
          },
          go: {
            q: "The slice has three items. Which index is last, and what does scores[3] do?",
            code: ["scores := []int{10, 12, 9}"],
            options: [
              {
                label: "Index 2 is last; scores[3] panics: index out of range [3] with length 3",
                correct: true,
                why: "Indexes run from 0 to len(scores) − 1, so the last one is 2. Go checks every slice and array index and panics when it is out of range, naming the index and the length.",
              },
              {
                label: "Index 3 is last; scores[3] is 9",
                why: "You used the length as the last position. len(scores) counts 3 items; the last position is len(scores) − 1, which is 2.",
              },
              {
                label: "Index 2 is last; scores[3] is 0",
                why: "You expected the zero value. Elements of a new slice are 0 until you set them, but there is no fourth element to read: the index is checked and the program panics rather than handing back 0.",
              },
              {
                label: "Index 2 is last; scores[3] does not compile",
                why: "Half right, and the wrong kind of error. The compiler cannot prove the length for an index it is given — it compiles, and the panic happens when that line runs.",
              },
            ],
            takeaway: "Last index = len − 1. Go checks indexes at run time and panics; a missing element is never quietly a zero value.",
            unsure: {
              label: "Not sure yet",
              blocks: [
                {
                  title: "Start here",
                  text: "Write the three items with their positions, starting at 0. Do not reach for the length yet.",
                },
                {
                  title: "Then check",
                  text: "Compare the last position with the count, then ask what this language does one position past it.",
                },
              ],
            },
          },
          java: {
            q: "The array has three items. Which index is last, and what does scores[3] do?",
            code: ["int[] scores = {10, 12, 9};"],
            options: [
              {
                label: "Index 2 is last; scores[3] throws ArrayIndexOutOfBoundsException",
                correct: true,
                why: "Indexes run from 0 to length − 1, so the last one is 2. Java checks the index against the array's length before it reads, and 3 fails that check at run time.",
              },
              {
                label: "Index 3 is last; scores[3] returns 9",
                why: "You used the length as the last position. The length is 3 items; the positions are 0, 1 and 2, so index 3 is already past the item you wanted.",
              },
              {
                label: "Index 2 is last; scores[3] returns 0",
                why: "You expected the read to be answered quietly, with a default. Array reads are checked: Java throws before any value is produced. 0 only appears as a default in a newly created array whose elements you never set.",
              },
              {
                label: "Index 2 is last; scores[3] doesn't compile",
                why: "Half right, and the wrong kind of error. The last index is 2, but the compiler only knows that scores is an int[] — the length is known when the program runs. So the line compiles and fails with ArrayIndexOutOfBoundsException.",
              },
            ],
            takeaway: "Last index = length − 1. Java checks every array read, so index 3 throws instead of returning a value.",
            unsure: {
              label: "Not sure yet",
              blocks: [
                {
                  title: "Start here",
                  text: "Write the three items with their positions, starting at 0. Do not reach for the length yet.",
                },
                {
                  title: "Then check",
                  text: "Compare the last position with the count, then ask what this language does one position past it.",
                },
              ],
            },
          },
          javascript: {
            q: "The array has three items. Which index is last, and what does scores[3] give?",
            code: ["const scores = [10, 12, 9];"],
            options: [
              {
                label: "Index 2 is last; scores[3] is undefined",
                correct: true,
                why: "Positions count 0, 1, 2 while the length counts 3 items, so index 3 is one past the end. JavaScript does not check the bound: a missing index reads as an absent property and gives undefined.",
              },
              {
                label: "Index 3 is last; scores[3] is 9",
                why: "You used the length as the last position. Length is how many items there are; the last index is length − 1, because counting starts at 0.",
              },
              {
                label: "Index 2 is last; scores[3] throws an error",
                why: "You expected a bounds check, as Python raises IndexError. JavaScript has none here: reading index 3 quietly gives undefined, which is why the bug shows up later as NaN rather than at this line.",
              },
              {
                label: "Index 3 is last; scores[3] is undefined",
                why: "The undefined part is right, the index is not. Index 3 is one past the end; the last item sits at index 2. You can also write scores[scores.length - 1] so the position is computed rather than typed.",
              },
            ],
            takeaway: "Last index = length − 1. In JavaScript index 3 is a missing property, so you get undefined — not an error.",
            unsure: {
              label: "Not sure yet",
              blocks: [
                {
                  title: "Start here",
                  text: "Write the three items with their positions, starting at 0. Do not reach for the length yet.",
                },
                {
                  title: "Then check",
                  text: "Compare the last position with the count, then ask what this language does one position past it.",
                },
              ],
            },
          },
          kotlin: {
            q: "The array has three items. Which index is last, and what does scores[3] do?",
            code: ["val scores = intArrayOf(10, 12, 9)"],
            options: [
              {
                label: "Index 2 is last; scores[3] throws ArrayIndexOutOfBoundsException",
                correct: true,
                why: "Indexes run from 0 to size − 1, so the last one is 2. Reading an array is checked at run time and throws before any value comes back — the same exception Java throws for an array.",
              },
              {
                label: "Index 3 is last; scores[3] is 9",
                why: "You used the size as the last position. size counts 3 items; the positions are 0, 1 and 2, so index 3 is one past the end.",
              },
              {
                label: "Index 2 is last; scores[3] gives 0",
                why: "You expected the default. A new IntArray is filled with 0, but there is no fourth slot here: the read is checked and throws instead of handing back a value.",
              },
              {
                label: "Index 2 is last; scores[3] gives null",
                why: "An IntArray holds primitive ints and cannot hold null, so null is never the answer. When an index might be missing, scores.getOrNull(3) returns null on purpose and makes you handle it.",
              },
            ],
            takeaway: "Last index = size − 1. Kotlin checks array indexes and throws; getOrNull(3) is the form that gives null instead.",
            unsure: {
              label: "Not sure yet",
              blocks: [
                {
                  title: "Start here",
                  text: "Write the three items with their positions, starting at 0. Do not reach for the length yet.",
                },
                {
                  title: "Then check",
                  text: "Compare the last position with the count, then ask what this language does one position past it.",
                },
              ],
            },
          },
          php: {
            q: "The array has three items. Which index is last, and what does $scores[3] do?",
            code: ["$scores = [10, 12, 9];"],
            options: [
              {
                label: "Index 2 is last; $scores[3] warns “Undefined array key 3” and gives null",
                correct: true,
                why: "A PHP array is a map keyed by integers here, and the keys run 0, 1, 2. Reading a key that was never set is not fatal: from PHP 8 it raises a warning and evaluates to null, so the mistake travels on into later arithmetic.",
              },
              {
                label: "Index 3 is last; $scores[3] is 9",
                why: "You used the count as the last position. count($scores) is 3 items; the keys are 0, 1 and 2, so 3 is one past the end.",
              },
              {
                label: "Index 2 is last; $scores[3] throws an exception",
                why: "You expected a hard stop. A missing key is a warning plus null, not an exception — which is exactly why it is easy to miss. Check array_key_exists or isset first when a key may not be there.",
              },
              {
                label: "Index 2 is last; $scores[3] creates the key and gives 0",
                why: "Writing does that: $scores[3] = 0 adds a fourth element. Reading it creates nothing — it warns and gives null.",
              },
            ],
            takeaway: "Last index = count − 1. Reading a missing key warns and gives null in PHP 8; only a write creates the key.",
            unsure: {
              label: "Not sure yet",
              blocks: [
                {
                  title: "Start here",
                  text: "Write the three items with their positions, starting at 0. Do not reach for the length yet.",
                },
                {
                  title: "Then check",
                  text: "Compare the last position with the count, then ask what this language does one position past it.",
                },
              ],
            },
          },
          ruby: {
            q: "The array has three items. Which index is last, and what does scores[3] give?",
            code: ["scores = [10, 12, 9]"],
            options: [
              {
                label: "Index 2 is last; scores[3] gives nil",
                correct: true,
                why: "Positions count 0, 1, 2 while the length counts 3 items, so index 3 is one past the end. Ruby answers a missing index with nil instead of raising, so the mistake surfaces later as NoMethodError on nil.",
              },
              {
                label: "Index 3 is last; scores[3] is 9",
                why: "You used the length as the last position. scores.length is 3 items; the last item sits at length - 1, which is 2.",
              },
              {
                label: "Index 2 is last; scores[3] raises IndexError",
                why: "That is scores.fetch(3). Bracket access is the lenient one: it gives nil and keeps going. fetch is worth reaching for when a missing index should be loud.",
              },
              {
                label: "Index 2 is last; scores[3] gives 0",
                why: "0 is the value of the items you stored, not a default Ruby supplies. A missing index is nil, and nil is not a number — adding to it raises NoMethodError.",
              },
            ],
            takeaway: "Last index = length − 1. Bracket access past the end gives nil; fetch raises IndexError.",
            unsure: {
              label: "Not sure yet",
              blocks: [
                {
                  title: "Start here",
                  text: "Write the three items with their positions, starting at 0. Do not reach for the length yet.",
                },
                {
                  title: "Then check",
                  text: "Compare the last position with the count, then ask what this language does one position past it.",
                },
              ],
            },
          },
          rust: {
            q: "The array has three items. Which index is last, and what does scores.get(3) give?",
            code: ["let scores = [10, 12, 9];", "println!(\"{:?}\", scores.get(3));"],
            options: [
              {
                label: "Index 2 is last; get(3) gives None and the program carries on",
                correct: true,
                why: "Positions count 0, 1, 2 while the length counts 3 items, so index 3 is one past the end. get returns an Option: None is the answer for a missing index, and the compiler makes you say what to do with it.",
              },
              {
                label: "Index 3 is last; get(3) gives Some(9)",
                why: "You used the length as the last position. The array holds three items at 0, 1 and 2, so get(3) has nothing to hand back; scores.get(2) is the one that gives Some(9).",
              },
              {
                label: "Index 2 is last; get(3) panics",
                why: "You are thinking of scores[3] with brackets, which does panic at run time. get is the checked form: it returns None instead of stopping the program, which is why it is the one to reach for when the index comes from somewhere else.",
              },
              {
                label: "Index 2 is last; get(3) gives Some(0)",
                why: "None means “no item at this index”, not “an item worth 0”. Some(0) would claim a fourth element that holds 0, and this array has no fourth element.",
              },
            ],
            takeaway: "Last index = len − 1. scores[3] panics; scores.get(3) returns None, and the compiler makes you handle it.",
            unsure: {
              label: "Not sure yet",
              blocks: [
                {
                  title: "Start here",
                  text: "Write the three items with their positions, starting at 0. Do not reach for the length yet.",
                },
                {
                  title: "Then check",
                  text: "Compare the last position with the count, then ask what this language does one position past it.",
                },
              ],
            },
          },
          swift: {
            q: "The array has three items. Which index is last, and what does scores[3] do?",
            code: ["let scores = [10, 12, 9]"],
            options: [
              {
                label: "Index 2 is last; scores[3] traps with “Index out of range” and the program stops",
                correct: true,
                why: "Indexes run from 0 to count − 1, so the last one is 2. Subscripting past the end is a precondition failure, not a thrown error: nothing can catch it and the process stops — which is why scores.indices.contains(3) is checked first.",
              },
              {
                label: "Index 3 is last; scores[3] is 9",
                why: "You used the count as the last position. count is 3 items; the last position is count − 1, which is 2.",
              },
              {
                label: "Index 2 is last; scores[3] throws an error you can catch with do/catch",
                why: "Swift's errors come from throws, and subscripting does not throw. This is a trap: no do/catch sees it, the program simply stops. Check scores.indices.contains(3) before reading instead.",
              },
              {
                label: "Index 2 is last; scores[3] gives nil",
                why: "nil needs an optional, and scores[3] is typed Int. scores.last is the optional one — Optional(9) here, because an empty array has no last. A missing index traps rather than giving nil.",
              },
            ],
            takeaway: "Last index = count − 1. Swift traps on a bad index — nothing catches it; scores.last is the optional, safe form.",
            unsure: {
              label: "Not sure yet",
              blocks: [
                {
                  title: "Start here",
                  text: "Write the three items with their positions, starting at 0. Do not reach for the length yet.",
                },
                {
                  title: "Then check",
                  text: "Compare the last position with the count, then ask what this language does one position past it.",
                },
              ],
            },
          },
          typescript: {
            q: "The array has three items. Which index is last, and what does scores[3] give?",
            code: ["const scores: number[] = [10, 12, 9];"],
            options: [
              {
                label: "Index 2 is last; scores[3] is undefined at run time",
                correct: true,
                why: "Positions count 0, 1, 2 while the length counts 3 items, so index 3 is one past the end. The types are erased before the code runs and no bound is checked, so the value is undefined — exactly as in plain JavaScript.",
              },
              {
                label: "Index 3 is last; scores[3] is 9",
                why: "You used the length as the last position. The array holds 3 items at 0, 1 and 2, so index 3 is already past the item you wanted.",
              },
              {
                label: "Index 2 is last; scores[3] is a compile error",
                why: "The type says number[], and by default TypeScript trusts that any number is a valid index, so this compiles. Turn on noUncheckedIndexedAccess and the type becomes number | undefined, which makes you deal with the missing item before it runs.",
              },
              {
                label: "Index 2 is last; scores[3] throws an error",
                why: "You expected a bounds check. A type is a build-time promise, not a run-time guard: the line compiles and quietly gives undefined, which is why the bug turns up later as NaN rather than at this line.",
              },
            ],
            takeaway: "Last index = length − 1. Types are erased, so at run time TypeScript behaves like JavaScript: index 3 gives undefined unless noUncheckedIndexedAccess is on.",
            unsure: {
              label: "Not sure yet",
              blocks: [
                {
                  title: "Start here",
                  text: "Write the three items with their positions, starting at 0. Do not reach for the length yet.",
                },
                {
                  title: "Then check",
                  text: "Compare the last position with the count, then ask what this language does one position past it.",
                },
              ],
            },
          },
        },
      },
      terms: [
        ["index", "A position, counted from 0."],
        ["length", "How many items are stored."],
        ["iterate", "Visit the items one by one."],
      ],
    },
  ],
  samples: {
    ada: {
      start: {
        code: [
          "with Ada.Text_IO;",
          "",
          "procedure Hello is",
          "begin",
          "   Ada.Text_IO.Put_Line(\"Hello, world\");",
          "end Hello;",
        ],
        note: "The procedure name must match the file name.",
      },
    },
    assembly: {
      start: {
        code: [
          "; x86-64 Linux, assembled with nasm",
          "global _start",
          "section .text",
          "_start:",
          "    mov rax, 1          ; write",
          "    mov rdi, 1          ; stdout",
          "    mov rsi, message",
          "    mov rdx, 13         ; byte count",
          "    syscall",
          "    mov rax, 60         ; exit",
          "    xor rdi, rdi",
          "    syscall",
          "section .data",
          "message: db \"Hello, world\", 10",
        ],
        note: "Reading only: this is specific to one CPU and operating system.",
      },
    },
    bash: {
      start: {
        code: ["echo \"Hello, world\""],
        note: "echo is a program, not syntax — the shell just finds it on PATH.",
      },
    },
    c: {
      start: {
        code: ["#include <stdio.h>", "", "int main(void) {", "    puts(\"Hello, world\");", "    return 0;", "}"],
        note: "puts adds the newline for you and needs the stdio header.",
      },
    },
    csharp: {
      start: {
        code: [
          "using System;",
          "",
          "class Program {",
          "    static void Main() {",
          "        Console.WriteLine(\"Hello, world\");",
          "    }",
          "}",
        ],
        note: "Top-level statements exist now, but the Main method is still the shape you will read most.",
      },
      variables: {
        code: [
          "int score = 10;",
          "Console.WriteLine(score);   // 10",
          "",
          "score = 12;",
          "Console.WriteLine(score);   // 12",
        ],
        note: "var would infer int; the rules are the same.",
      },
      decisions: {
        code: [
          "int score = 60;",
          "",
          "if (score >= 60) {",
          "    Console.WriteLine(\"pass\");",
          "} else {",
          "    Console.WriteLine(\"try again\");",
          "}",
        ],
        note: "Braces are the block, and the test goes in parentheses.",
      },
      loops: {
        code: [
          "int total = 0;",
          "for (int i = 1; i < 5; i++) {",
          "    total += i;",
          "}",
          "Console.WriteLine(total);   // 10",
        ],
        note: "The test is checked before each pass.",
      },
      functions: {
        code: [
          "static int Add(int a, int b) {",
          "    return a + b;",
          "}",
          "",
          "Console.WriteLine(Add(2, 3) + 1);   // 6",
        ],
        note: "The return type is declared before the name.",
      },
      collections: {
        code: [
          "var scores = new List<int> { 10, 12, 9 };",
          "",
          "Console.WriteLine(scores.Count);              // 3",
          "Console.WriteLine(scores[scores.Count - 1]);  // 9",
          "// scores[3] throws ArgumentOutOfRangeException",
        ],
        note: "A List grows; an int[] is fixed in size.",
      },
    },
    cpp: {
      start: {
        code: ["#include <iostream>", "", "int main() {", "    std::cout << \"Hello, world\\n\";", "}"],
        note: "You include what you use and provide the entry point.",
      },
      variables: {
        code: [
          "int score = 10;",
          "std::cout << score << \"\\n\";   // 10",
          "",
          "score = 12;",
          "std::cout << score << \"\\n\";   // 12",
        ],
        note: "The type is fixed at the declaration.",
      },
      decisions: {
        code: [
          "int score = 60;",
          "",
          "if (score >= 60) {",
          "    std::cout << \"pass\\n\";",
          "} else {",
          "    std::cout << \"try again\\n\";",
          "}",
        ],
        note: "Braces are the block; a single statement can omit them, which invites bugs.",
      },
      loops: {
        code: [
          "int total = 0;",
          "for (int i = 1; i < 5; ++i) {",
          "    total += i;",
          "}",
          "std::cout << total << \"\\n\";   // 10",
        ],
        note: "++i and i++ behave the same here; both run four times.",
      },
      functions: {
        code: [
          "int add(int a, int b) {",
          "    return a + b;",
          "}",
          "",
          "std::cout << add(2, 3) + 1 << \"\\n\";   // 6",
        ],
        note: "Declare the return type, and every path should return a value.",
      },
      collections: {
        code: [
          "std::vector<int> scores = {10, 12, 9};",
          "",
          "std::cout << scores.size() << \"\\n\";   // 3",
          "std::cout << scores.back() << \"\\n\";   // 9",
          "// scores[3] is undefined behaviour: no bounds check",
        ],
        note: "Use .at() when you want the bounds check.",
      },
    },
    cobol: {
      start: {
        code: [
          "IDENTIFICATION DIVISION.",
          "PROGRAM-ID. HELLO.",
          "PROCEDURE DIVISION.",
          "    DISPLAY \"Hello, world\".",
          "    STOP RUN.",
        ],
        note: "Fixed divisions and full stops; verbose by design.",
      },
    },
    clojure: {
      start: {
        code: ["(println \"Hello, world\")"],
        note: "Code is data: a function call is a list inside parentheses.",
      },
    },
    crystal: {
      start: {
        code: ["puts \"Hello, world\""],
        note: "Ruby-shaped code, compiled to a native binary.",
      },
    },
    dart: {
      start: {
        code: ["void main() {", "  print('Hello, world');", "}"],
        note: "Single quotes work as well as double quotes in Dart.",
      },
    },
    elixir: {
      start: {
        code: ["IO.puts(\"Hello, world\")"],
        note: "One line works in iex; a project would put it in a module.",
      },
    },
    erlang: {
      start: {
        code: ["-module(hello).", "-export([main/0]).", "", "main() ->", "    io:format(\"Hello, world~n\")."],
        note: "~n is the newline inside a format string.",
      },
    },
    fsharp: {
      start: {
        code: ["printfn \"Hello, world\""],
        note: "F# infers types and keeps functions first-class.",
      },
    },
    fortran: {
      start: {
        code: ["program hello", "  implicit none", "  print *, \"Hello, world\"", "end program hello"],
        note: "implicit none is the modern default worth keeping.",
      },
    },
    go: {
      start: {
        code: [
          "package main",
          "",
          "import \"fmt\"",
          "",
          "func main() {",
          "    fmt.Println(\"Hello, world\")",
          "}",
        ],
        note: "A package, an import, a main function. Nothing is implicit.",
      },
      variables: {
        code: ["score := 10", "fmt.Println(score)   // 10", "", "score = 12", "fmt.Println(score)   // 12"],
        note: ":= declares; = assigns to a name that already exists.",
      },
      decisions: {
        code: [
          "score := 60",
          "",
          "if score >= 60 {",
          "    fmt.Println(\"pass\")",
          "} else {",
          "    fmt.Println(\"try again\")",
          "}",
        ],
        note: "No parentheses around the test, and the opening brace must stay on the same line.",
      },
      loops: {
        code: ["total := 0", "for i := 1; i < 5; i++ {", "    total += i", "}", "fmt.Println(total)   // 10"],
        note: "Go has one loop keyword; while-style loops drop the other clauses.",
      },
      functions: {
        code: ["func add(a int, b int) int {", "    return a + b", "}", "", "fmt.Println(add(2, 3) + 1)   // 6"],
        note: "The return type comes after the parameters.",
      },
      collections: {
        code: [
          "scores := []int{10, 12, 9}",
          "",
          "fmt.Println(len(scores))   // 3",
          "fmt.Println(scores[2])     // 9",
          "// scores[3] panics: index out of range",
        ],
        note: "A slice carries its length, so Go checks the index and panics.",
      },
    },
    groovy: {
      start: {
        code: ["println \"Hello, world\""],
        note: "Parentheses are optional, as in Ruby.",
      },
    },
    haskell: {
      start: {
        code: ["main :: IO ()", "main = putStrLn \"Hello, world\""],
        note: "The type line is optional; main is the entry point.",
      },
    },
    java: {
      start: {
        code: [
          "public class Main {",
          "    public static void main(String[] args) {",
          "        System.out.println(\"Hello, world\");",
          "    }",
          "}",
        ],
        note: "Every Java program starts from a class with a main method.",
      },
      variables: {
        code: [
          "int score = 10;",
          "System.out.println(score);   // 10",
          "",
          "score = 12;",
          "System.out.println(score);   // 12",
        ],
        note: "The type is written once, at the declaration.",
      },
      decisions: {
        code: [
          "int score = 60;",
          "",
          "if (score >= 60) {",
          "    System.out.println(\"pass\");",
          "} else {",
          "    System.out.println(\"try again\");",
          "}",
        ],
        note: "Braces are the block, and the test goes in parentheses.",
      },
      loops: {
        code: [
          "int total = 0;",
          "for (int i = 1; i < 5; i++) {",
          "    total += i;",
          "}",
          "System.out.println(total);   // 10",
        ],
        note: "i < 5 is checked before each pass.",
      },
      functions: {
        code: [
          "static int add(int a, int b) {",
          "    return a + b;",
          "}",
          "",
          "System.out.println(add(2, 3) + 1);   // 6",
        ],
        note: "The return type is part of the signature.",
      },
      collections: {
        code: [
          "int[] scores = {10, 12, 9};",
          "",
          "System.out.println(scores.length);                  // 3",
          "System.out.println(scores[scores.length - 1]);      // 9",
          "// scores[3] throws ArrayIndexOutOfBoundsException",
        ],
        note: "Arrays are fixed in size; a List grows when you need that.",
      },
    },
    javascript: {
      start: {
        code: ["console.log(\"Hello, world\");"],
        note: "The browser already has console; nothing to install.",
      },
      variables: {
        code: ["let score = 10;", "console.log(score);   // 10", "", "score = 12;", "console.log(score);   // 12"],
        note: "let allows a new value; const would not.",
      },
      decisions: {
        code: [
          "const score = 60;",
          "",
          "if (score >= 60) {",
          "  console.log(\"pass\");",
          "} else {",
          "  console.log(\"try again\");",
          "}",
        ],
        note: "Braces are the block, and the test goes in parentheses.",
      },
      loops: {
        code: [
          "let total = 0;",
          "for (let i = 1; i < 5; i++) {",
          "  total += i;",
          "}",
          "console.log(total);   // 10",
        ],
        note: "The test runs before each pass: at 5 it fails and the loop ends.",
      },
      functions: {
        code: ["function add(a, b) {", "  return a + b;", "}", "", "console.log(add(2, 3) + 1);   // 6"],
        note: "Without return, the call gives undefined.",
      },
      collections: {
        code: [
          "const scores = [10, 12, 9];",
          "",
          "console.log(scores.length);   // 3",
          "console.log(scores[2]);      // 9",
          "console.log(scores[3]);      // undefined, not an error",
        ],
        note: "Indexing past the end is silent here — a common source of NaN.",
      },
    },
    julia: {
      start: {
        code: ["println(\"Hello, world\")"],
        note: "Julia reads like Python and compiles like a numerical language.",
      },
    },
    kotlin: {
      start: {
        code: ["fun main() {", "    println(\"Hello, world\")", "}"],
        note: "Kotlin keeps the JVM but drops the class-and-static ceremony for entry points.",
      },
      variables: {
        code: ["var score = 10", "println(score)   // 10", "", "score = 12", "println(score)   // 12"],
        note: "val is read-only; var can change.",
      },
      decisions: {
        code: [
          "val score = 60",
          "",
          "if (score >= 60) {",
          "    println(\"pass\")",
          "} else {",
          "    println(\"try again\")",
          "}",
        ],
        note: "if is an expression here too, so it can hand a value back.",
      },
      loops: {
        code: ["var total = 0", "for (i in 1 until 5) {", "    total += i", "}", "println(total)   // 10"],
        note: "until excludes the end; 1..5 would include 5.",
      },
      functions: {
        code: ["fun add(a: Int, b: Int): Int {", "    return a + b", "}", "", "println(add(2, 3) + 1)   // 6"],
        note: "A single-expression function can be written as fun add(a: Int, b: Int) = a + b.",
      },
      collections: {
        code: [
          "val scores = listOf(10, 12, 9)",
          "",
          "println(scores.size)          // 3",
          "println(scores[2])            // 9",
          "println(scores.getOrNull(3))  // null — scores[3] would throw",
        ],
        note: "getOrNull asks the same question and answers with null instead of an exception.",
      },
    },
    lua: {
      start: {
        code: ["print(\"Hello, world\")"],
        note: "The runtime is tiny, which is why games embed it.",
      },
    },
    matlab: {
      start: {
        code: ["disp(\"Hello, world\")"],
        note: "Everything here is a matrix, including a single string.",
      },
    },
    nim: {
      start: {
        code: ["echo \"Hello, world\""],
        note: "Nim reads like Python and compiles to native code.",
      },
    },
    ocaml: {
      start: {
        code: ["print_endline \"Hello, world\""],
        note: "The function adds the newline; the string needs no brackets.",
      },
    },
    objectivec: {
      start: {
        code: [
          "#import <Foundation/Foundation.h>",
          "",
          "int main() {",
          "    printf(\"Hello, world\\n\");",
          "    return 0;",
          "}",
        ],
        note: "Objective-C is C with objects added, so C code still compiles.",
      },
    },
    php: {
      start: {
        code: ["<?php", "echo \"Hello, world\\n\";"],
        note: "A file starts in HTML mode; <?php switches to code.",
      },
      variables: {
        code: [
          "$score = 10;",
          "echo $score, \"\\n\";   // 10",
          "",
          "$score = 12;",
          "echo $score, \"\\n\";   // 12",
        ],
        note: "Every variable name carries a $.",
      },
      decisions: {
        code: [
          "$score = 60;",
          "",
          "if ($score >= 60) {",
          "    echo \"pass\\n\";",
          "} else {",
          "    echo \"try again\\n\";",
          "}",
        ],
        note: "Braces are optional for a single statement; write them anyway.",
      },
      loops: {
        code: [
          "$total = 0;",
          "for ($i = 1; $i < 5; $i++) {",
          "    $total += $i;",
          "}",
          "echo $total, \"\\n\";   // 10",
        ],
        note: "Same three-part for as C and Java.",
      },
      functions: {
        code: [
          "function add(int $a, int $b): int {",
          "    return $a + $b;",
          "}",
          "",
          "echo add(2, 3) + 1, \"\\n\";   // 6",
        ],
        note: "Types are optional but worth writing.",
      },
      collections: {
        code: [
          "$scores = [10, 12, 9];",
          "",
          "echo count($scores), \"\\n\";            // 3",
          "echo $scores[2], \"\\n\";               // 9",
          "echo $scores[3] ?? \"missing\", \"\\n\";   // missing, no error",
        ],
        note: "An array here is an ordered map, so a missing index is an absent key, not a crash.",
      },
    },
    perl: {
      start: {
        code: ["print \"Hello, world\\n\";"],
        note: "Parentheses are optional here; the semicolon is not.",
      },
    },
    powershell: {
      start: {
        code: ["Write-Output \"Hello, world\""],
        note: "Commands pass objects, so the text arrives as data, not raw bytes.",
      },
    },
    prolog: {
      start: {
        code: [":- initialization(main, main).", "", "main :-", "    writeln('Hello, world')."],
        note: "You state a fact, and the engine runs the goal you name.",
      },
    },
    python: {
      start: {
        code: ["print(\"Hello, world\")"],
        note: "No semicolons, no setup: quotes mark the text, print sends it to the screen.",
      },
      variables: {
        code: ["score = 10", "print(score)   # 10", "", "score = 12", "print(score)   # 12 — the name moved"],
        note: "No type to declare. The name simply points at a new value.",
      },
      decisions: {
        code: ["score = 60", "", "if score >= 60:", "    print(\"pass\")", "else:", "    print(\"try again\")"],
        note: "Indentation is the block. The colon opens it.",
      },
      loops: {
        code: [
          "total = 0",
          "for i in range(1, 5):",
          "    total += i",
          "",
          "print(total)   # 10 — four passes, not five",
        ],
        note: "range(1, 5) stops before 5.",
      },
      functions: {
        code: [
          "def add(a, b):",
          "    return a + b",
          "",
          "print(add(2, 3))       # 5",
          "print(add(2, 3) + 1)   # 6 — the value came back",
        ],
        note: "def names it; return hands the value out.",
      },
      collections: {
        code: [
          "scores = [10, 12, 9]",
          "",
          "print(len(scores))   # 3",
          "print(scores[2])     # 9 — the last index is length - 1",
          "print(scores[3])     # IndexError: index out of range",
        ],
        note: "Negative indexes work too: scores[-1] is 9.",
      },
    },
    r: {
      start: {
        code: ["cat(\"Hello, world\\n\")"],
        note: "cat writes text; print shows a value with R's own formatting.",
      },
    },
    ruby: {
      start: {
        code: ["puts \"Hello, world\""],
        note: "No parentheses, no semicolon, no import.",
      },
      variables: {
        code: ["score = 10", "puts score   # 10", "", "score = 12", "puts score   # 12"],
        note: "Plain names are local variables; @score would belong to an object.",
      },
      decisions: {
        code: ["score = 60", "", "if score >= 60", "  puts \"pass\"", "else", "  puts \"try again\"", "end"],
        note: "No parentheses and no colon; end closes the block.",
      },
      loops: {
        code: ["total = 0", "(1...5).each do |i|", "  total += i", "end", "", "puts total   # 10"],
        note: "Three dots excludes 5; two dots would include it.",
      },
      functions: {
        code: ["def add(a, b)", "  a + b", "end", "", "puts add(2, 3) + 1   # 6"],
        note: "The last expression is returned automatically.",
      },
      collections: {
        code: [
          "scores = [10, 12, 9]",
          "",
          "puts scores.length   # 3",
          "puts scores[2]       # 9",
          "p scores[3]          # nil — past the end is nil, not an error",
        ],
        note: "fetch raises instead when a missing index should stop you.",
      },
    },
    rust: {
      start: {
        code: ["fn main() {", "    println!(\"Hello, world\");", "}"],
        note: "The ! marks a macro, not a function call.",
      },
      variables: {
        code: [
          "let mut score = 10;",
          "println!(\"{score}\");   // 10",
          "",
          "score = 12;",
          "println!(\"{score}\");   // 12",
        ],
        note: "let is immutable by default; mut opts into a new value.",
      },
      decisions: {
        code: [
          "let score = 60;",
          "",
          "if score >= 60 {",
          "    println!(\"pass\");",
          "} else {",
          "    println!(\"try again\");",
          "}",
        ],
        note: "if is an expression, so it can produce a value instead of just running a block.",
      },
      loops: {
        code: ["let mut total = 0;", "for i in 1..5 {", "    total += i;", "}", "println!(\"{total}\");   // 10"],
        note: "1..5 stops before 5, exactly like Python's range.",
      },
      functions: {
        code: ["fn add(a: i32, b: i32) -> i32 {", "    a + b", "}", "", "println!(\"{}\", add(2, 3) + 1);   // 6"],
        note: "The last expression is the return value — no return keyword needed.",
      },
      collections: {
        code: [
          "let scores = vec![10, 12, 9];",
          "",
          "println!(\"{}\", scores.len());   // 3",
          "println!(\"{}\", scores[2]);      // 9",
          "// scores[3] panics; scores.get(3) returns None instead",
        ],
        note: "Use .get() when the index might be out of range: it gives an Option, not a panic.",
      },
    },
    sql: {
      start: {
        code: ["SELECT 'Hello, world' AS greeting;"],
        note: "SQL asks a database questions rather than running a program. Some engines need FROM dual after the SELECT.",
      },
    },
    scala: {
      start: {
        code: ["@main def hello() = println(\"Hello, world\")"],
        note: "Scala 3 style; older code wraps this in an object with a main method.",
      },
    },
    scheme: {
      start: {
        code: ["(display \"Hello, world\")", "(newline)"],
        note: "display does not add a newline, so you print one yourself.",
      },
    },
    solidity: {
      start: {
        code: [
          "pragma solidity ^0.8.0;",
          "",
          "contract Hello {",
          "    function greet() public pure returns (string memory) {",
          "        return \"Hello, world\";",
          "    }",
          "}",
        ],
        note: "Contracts do not print; the caller reads the returned value.",
      },
    },
    swift: {
      start: {
        code: ["print(\"Hello, world\")"],
        note: "Plain text output needs no import.",
      },
      variables: {
        code: ["var score = 10", "print(score)   // 10", "", "score = 12", "print(score)   // 12"],
        note: "let is a constant; var can change.",
      },
      decisions: {
        code: [
          "let score = 60",
          "",
          "if score >= 60 {",
          "    print(\"pass\")",
          "} else {",
          "    print(\"try again\")",
          "}",
        ],
        note: "Parentheses around the test are optional; the braces are not.",
      },
      loops: {
        code: ["var total = 0", "for i in 1..<5 {", "    total += i", "}", "print(total)   // 10"],
        note: "1..<5 excludes 5; 1...5 includes it.",
      },
      functions: {
        code: [
          "func add(_ a: Int, _ b: Int) -> Int {",
          "    return a + b",
          "}",
          "",
          "print(add(2, 3) + 1)   // 6",
        ],
        note: "The underscore drops the argument label at the call site.",
      },
      collections: {
        code: [
          "let scores = [10, 12, 9]",
          "",
          "print(scores.count)                  // 3",
          "print(scores[2])                     // 9",
          "print(scores.indices.contains(3))    // false — scores[3] would trap",
        ],
        note: "Check indices first when the position comes from outside your code.",
      },
    },
    typescript: {
      start: {
        code: ["const greeting: string = \"Hello, world\";", "console.log(greeting);"],
        note: "Types are checked, then erased: this runs as JavaScript.",
      },
      variables: {
        code: ["let score: number = 10;", "score = 12;", "console.log(score);   // 12"],
        note: "The type is a promise the compiler checks; let still allows a new value.",
      },
      decisions: {
        code: [
          "const score: number = 60;",
          "",
          "if (score >= 60) {",
          "  console.log(\"pass\");",
          "} else {",
          "  console.log(\"try again\");",
          "}",
        ],
        note: "The type sits on the declaration; braces and parentheses are the same as JavaScript.",
      },
      loops: {
        code: [
          "let total: number = 0;",
          "for (let i = 1; i < 5; i++) {",
          "  total += i;",
          "}",
          "console.log(total);   // 10",
        ],
        note: "Same loop as JavaScript; the type only exists at build time.",
      },
      functions: {
        code: [
          "function add(a: number, b: number): number {",
          "  return a + b;",
          "}",
          "",
          "console.log(add(2, 3) + 1);   // 6",
        ],
        note: "The return type catches a missing return before you run anything.",
      },
      collections: {
        code: [
          "const scores: number[] = [10, 12, 9];",
          "",
          "console.log(scores.length);   // 3",
          "console.log(scores[2]);       // 9",
          "console.log(scores[3]);       // undefined — the type does not check the index",
        ],
        note: "The type says the array holds numbers; it cannot promise index 3 exists.",
      },
    },
    vbnet: {
      start: {
        code: [
          "Module Program",
          "    Sub Main()",
          "        Console.WriteLine(\"Hello, world\")",
          "    End Sub",
          "End Module",
        ],
        note: "Blocks close with End, not braces.",
      },
    },
    zig: {
      start: {
        code: [
          "const std = @import(\"std\");",
          "",
          "pub fn main() void {",
          "    std.debug.print(\"Hello, world\\n\", .{});",
          "}",
        ],
        note: "Zig makes allocation and imports explicit; nothing is implicit.",
      },
    },
  },
};