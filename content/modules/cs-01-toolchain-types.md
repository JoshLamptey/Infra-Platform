---
slug: cs-01-toolchain-types
title: "C# 1 — Toolchain, types and control flow"
order: 1
---

You already write good software. This week is not about learning to program again; it is about the handful of places where C# will disagree with your Python reflexes, and the **compiler** is the one doing the disagreeing.

By the end you should be able to:

- create, build and run a console project with the `dotnet` CLI and say what each generated file is for;
- predict what integer arithmetic does in C#, including when it silently goes wrong;
- explain what `var` and `null` mean in a statically typed language;
- write branches and loops without leaning on Python's truthiness or `range()`.

The week has three parts: this lesson, a few **Run it yourself** labs, and a quiz with **three code questions** (your C# is compiled and executed against hidden tests) and **three written questions**.

## 1. The toolchain: what `dotnet` does for you

In Python you type `python app.py` and the interpreter reads your source directly. C# adds a step: the compiler turns your source into an intermediate form (IL, stored in a `.dll`), and the .NET runtime then runs that. The `dotnet` command wraps all of it.

| You do this in Python | You do this in C# |
|---|---|
| `python app.py` | `dotnet run` |
| `python -m venv`, `pip install` | NuGet packages, declared in the project file |
| `requirements.txt` or `pyproject.toml` | the `.csproj` file |
| `__pycache__` | `bin/` and `obj/` folders |
| errors appear when the line runs | most errors appear at **build** time, before anything runs |

### Run it yourself: your first project

```bash
dotnet --version
dotnet new console -n Week1
cd Week1
dotnet run
```

You should see `Hello, World!`. Now look at what was generated:

```text
Week1/
  Week1.csproj
  Program.cs
```

The project file is plain XML. It says what to build and which framework to target:

```xml
<Project Sdk="Microsoft.NET.Sdk">

  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net8.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
  </PropertyGroup>

</Project>
```

`OutputType` of `Exe` makes it a runnable program. `ImplicitUsings` quietly adds the common `using` lines for you. `Nullable` turns on null warnings (more on that in section 7). And the program itself, in the newest style:

```csharp
// local only
// See https://aka.ms/new-console-template for more information
Console.WriteLine("Hello, World!");
```

```text
Hello, World!
```

That bare statement is a **top-level statement** (C# 9). It is a shortcut: behind the scenes the compiler wraps it in a class with a `Main` method. The older, explicit form is what you will see in most existing code, and it is what the sandbox on this site understands:

```csharp
using System;

namespace Hello
{
    class Program
    {
        static void Main(string[] args)
        {
            Console.WriteLine("Hello, World!");
        }
    }
}
```

```text
Hello, World!
```

Three things to notice. `using System;` imports a namespace so you can write `Console` instead of `System.Console` (like `from x import y`, but for a whole namespace). A `namespace` is a named container, roughly a Python package. And **everything lives inside a class**: there are no free-floating functions at module level.

Run `dotnet build` and look inside `bin/Debug/net8.0/`: that is where `Week1.dll` lands. `dotnet run` is simply "build, then run".

<Callout variant="warning">

**The sandbox is older than your laptop.** The runner behind this site's code editor uses **Mono**, a compiler that understands roughly **C# 6 and 7**. Records, switch expressions, top-level statements, `string?` and file-scoped namespaces will not compile there. This lesson teaches modern C# for your own machine, and marks anything the sandbox cannot run with a `// local only` comment. In graded exercises you write a `public static class Solution` and **never write a `Main` method**; the grader supplies its own.

</Callout>

## 2. Static typing instead of duck typing

In Python a name can point at anything, and the type is checked only when a line runs. In C# every variable has a type that is fixed at compile time:

```csharp
int n = 5;
n = "five";   // error CS0029
```

```text
error CS0029: Cannot implicitly convert type 'string' to 'int'
```

The program never starts. In Python, `n = "five"` is perfectly legal and any problem shows up later, somewhere else.

### `var` is not dynamic typing

`var` means "work out the type from the right-hand side". The type is still fixed:

```csharp
var count = 3;         // the compiler infers int
var title = "Week 1";  // string
count = "three";       // error CS0029
```

```text
error CS0029: Cannot implicitly convert type 'string' to 'int'
```

`var` needs something to infer from: `var x;` on its own is error CS0818.

### Conversions: widening is free, narrowing is explicit

Going to a bigger type is safe, so the compiler does it for you. Going to a smaller type can lose information, so it makes you say so with a **cast**:

```csharp
int n = 7;
long wide = n;        // fine: every int fits in a long
double half = n / 2;  // n / 2 is computed first (see section 4), then widened
int back = half;      // error CS0266
```

```text
error CS0266: Cannot implicitly convert type 'double' to 'int'. An explicit conversion exists (are you missing a cast?)
```

```csharp
double price = 9.99;
Console.WriteLine((int)price);
Console.WriteLine((int)-price);
```

```text
9
-9
```

A cast from `double` to `int` **truncates toward zero**; it does not round.

### The compiler catches things Python only finds at runtime

```csharp
int total;
Console.WriteLine(total);   // error CS0165
```

```text
error CS0165: Use of unassigned local variable 'total'
```

The Python equivalent is a `NameError` or `UnboundLocalError` that fires only if that line actually executes. C# refuses to build if *any* path could read an unassigned variable.

<Callout variant="why">

**Why this matters.** A whole category of mistakes (wrong type, misspelled method, unassigned variable) is reported at build time with a file, line and error code such as `CS0029`. The code questions this week will show you those messages. Learning to read them is a real skill: fix the *first* error, rebuild, repeat.

</Callout>

## 3. The built-in types

| C# type | Size | Python analogue | Notes |
|---|---|---|---|
| `int` | 32-bit whole number | `int` | range about -2.1 billion to +2.1 billion; **overflows** |
| `long` | 64-bit whole number | `int` | write literals as `3000000000L` |
| `double` | 64-bit binary float | `float` | the default for `3.14` |
| `decimal` | 128-bit decimal | `decimal.Decimal` | write literals as `19.99m`; use for money |
| `bool` | true or false | `bool` | lowercase `true` and `false` |
| `char` | one UTF-16 character | (none; a 1-char `str`) | single quotes: `'A'` |
| `string` | text | `str` | double quotes; immutable |

The big difference is in the first row. A Python `int` grows as large as memory allows. A C# `int` has exactly 32 bits, and that has consequences we get to in section 4.

```csharp
int count = 42;
long population = 8000000000L;
double ratio = 0.75;
decimal price = 19.99m;
bool ready = true;
char grade = 'A';
string name = "Ada";
Console.WriteLine(count + " " + population + " " + ratio + " " + price + " " + ready + " " + grade + " " + name);
```

```text
42 8000000000 0.75 19.99 True A Ada
```

Note that `bool` prints as `True` with a capital T, even though you write `true`.

`double` is a binary float, exactly like Python's `float`, so it has the same famous rounding behaviour. `decimal` is base-10 and exact for values like `0.1`:

```csharp
Console.WriteLine(0.1 + 0.2 == 0.3);
Console.WriteLine(0.1m + 0.2m == 0.3m);
```

```text
False
True
```

<Callout variant="warning">

**Two runtimes, two accents.** The sandbox (Mono) and your local .NET 8 do not format or round everything identically. For example, printing a `double`:

```csharp
Console.WriteLine(0.1 + 0.2);
Console.WriteLine(1 / 3.0);
```

```text
# sandbox (Mono)
0.3
0.333333333333333
```

```text
# local (.NET 8)
0.30000000000000004
0.3333333333333333
```

Older Mono prints about 15 significant digits; modern .NET prints the shortest text that round-trips (the same thing Python does). The graded tests avoid anything like this, but keep it in mind when output you see in the sandbox differs from what you see locally. You will run both in the lab at the end.

</Callout>

## 4. Numbers: where Python habits bite

### Integer division

In Python `/` always gives a float and `//` floors. In C#, `/` on two integers is **integer division**, and it **truncates toward zero**:

| Expression | C# result | Python equivalent | Python result |
|---|---|---|---|
| `7 / 2` | `3` | `7 // 2` | `3` |
| `-7 / 2` | `-3` | `-7 // 2` | `-4` |
| `-7 % 3` | `-1` | `-7 % 3` | `2` |
| `7 / 2.0` | `3.5` | `7 / 2` | `3.5` |

```csharp
Console.WriteLine(7 / 2);
Console.WriteLine(-7 / 2);
Console.WriteLine(-7 % 3);
Console.WriteLine(7 / 2.0);
Console.WriteLine((double)7 / 2);
```

```text
3
-3
-1
3.5
3.5
```

Two rules fall out of this. The result type is decided by the **operand types**: if both are `int`, the answer is an `int`, and the fraction is thrown away. And `%` takes the **sign of the left operand** (Python's takes the sign of the right). To get a fractional answer, make at least one operand a `double`, either with a literal like `2.0` or a cast like `(double)7`.

The same typing rule applies to `char`, which is a number underneath:

```csharp
Console.WriteLine('a' + 1);
Console.WriteLine((char)('a' + 1));
```

```text
98
b
```

### Overflow: ints that silently wrap

A 32-bit `int` runs out of room at 2,147,483,647. Past that, C# does not raise an error by default; it **wraps around**:

```csharp
int x = int.MaxValue;
x = x + 1;
Console.WriteLine(x);
```

```text
-2147483648
```

In Python this would just be `2147483648`. The same thing sneaks into innocent-looking code, because the multiplication below is done in `int` *before* any widening to `long` can help:

```csharp
int a = 1000000;
Console.WriteLine(a * a);
Console.WriteLine((long)a * a);
```

```text
-727379968
1000000000000
```

Cast **one operand before** the operation (`(long)a * a`), not the result afterwards (`(long)(a * a)` is already wrong). Narrowing a `long` back to `int` wraps too:

```csharp
long big = 3000000000L;
Console.WriteLine(big);
Console.WriteLine((int)big);
```

```text
3000000000
-1294967296
```

You can ask C# to **check** instead of wrapping. Inside a `checked` expression or block, overflow throws `OverflowException`:

```csharp
try
{
    int y = int.MaxValue;
    y = checked(y + 1);
    Console.WriteLine(y);
}
catch (OverflowException e)
{
    Console.WriteLine("caught: " + e.Message);
}
```

```text
caught: Arithmetic operation resulted in an overflow.
```

You can also switch checking on for a whole project by adding `<CheckForOverflowUnderflow>true</CheckForOverflowUnderflow>` to the `PropertyGroup` in the `.csproj`. The default is unchecked because checking costs a little speed.

One more subtlety. When the compiler can see the whole calculation, because every operand is a constant, it does the arithmetic itself and refuses to build if the answer does not fit:

```csharp
int big = int.MaxValue + 1;   // error CS0220
```

```text
error CS0220: The operation overflows at compile time in checked mode
```

Wrapping that constant expression in `unchecked( ... )` or an `unchecked { }` block tells the compiler you meant it.

<Callout variant="warning">

**Digit separators and the sandbox.** C# 7 allows `1_000_000` for readability, and your local .NET 8 handles it correctly. The Mono compiler I tested (`mcs` 6.8) does not: it silently produced a value ten times too big for every underscore. Write plain digits (`1000000`) in anything you run in the sandbox. You will check this yourself in the lab.

</Callout>

## 5. Strings and console I/O

String interpolation is C#'s f-string. Put `$` in front and expressions in braces; a format after a colon controls the output (`D5` pads an integer to five digits, `F2` shows two decimals):

```csharp
string name = "Ada";
int age = 36;
Console.WriteLine($"{name} is {age}");
Console.WriteLine($"{42:D5}");
Console.WriteLine("ab" == "a" + "b");
```

```text
Ada is 36
00042
True
```

The last line surprises Java programmers: `==` on strings compares **contents**, as in Python.

Reading input uses `Console.ReadLine()`, which returns `null` when the input has run out. `int.Parse` throws on bad text; `int.TryParse` reports success with a `bool` and hands the number back through an `out` parameter (week 2 covers `out` properly):

```csharp
// input: Ada, 36
using System;

class Program
{
    static void Main()
    {
        Console.Write("Name? ");
        string name = Console.ReadLine();
        Console.Write("Age? ");
        string ageText = Console.ReadLine();
        if (int.TryParse(ageText, out var age))
            Console.WriteLine($"{name} will be {age + 1} next year.");
        else
            Console.WriteLine($"'{ageText}' is not a whole number.");
    }
}
```

```text
Name? Age? Ada will be 37 next year.
```

(The prompts run together because the sandbox's "Input" box supplies both lines at once, without echoing them.) Strings are **immutable**, as in Python; week 2 shows what that means for building text efficiently.

## 6. Control flow

Most of it is familiar, with different punctuation. Conditions go in parentheses, blocks in braces, statements end in semicolons, and indentation is only for humans.

| Python | C# |
|---|---|
| `elif` | `else if` |
| `and`, `or`, `not` | `&&`, `\|\|`, `!` |
| `x if cond else y` | `cond ? x : y` |
| `for i in range(1, 6):` | `for (int i = 1; i < 6; i++)` |
| `for ch in "abc":` | `foreach (char ch in "abc")` |

The big one: **a condition must be a `bool`**. There is no truthiness. `0`, `""` and `None` are not "falsy"; they are simply not booleans:

```csharp
int items = 3;
if (items)               // error CS0029
{
    Console.WriteLine("has items");
}
```

```text
error CS0029: Cannot implicitly convert type 'int' to 'bool'
```

Write `if (items != 0)` instead. Now the three loops together, plus `continue`:

```csharp
for (int i = 1; i < 6; i++)
{
    if (i == 3) continue;
    Console.Write(i + " ");
}
Console.WriteLine();

foreach (char c in "abc")
{
    Console.Write(c + "-");
}
Console.WriteLine();

int n = 27;
int steps = 0;
while (n != 1)
{
    n = (n % 2 == 0) ? n / 2 : 3 * n + 1;
    steps++;
}
Console.WriteLine("27 reaches 1 after " + steps + " steps");
```

```text
1 2 4 5 
a-b-c-
27 reaches 1 after 111 steps
```

A loop variable lives **only inside its loop**. In Python `i` is still available afterwards; in C# that is an error:

```csharp
for (int i = 0; i < 3; i++) { }
Console.WriteLine(i);   // error CS0103
```

```text
error CS0103: The name 'i' does not exist in the current context
```

The classic `switch` needs a `break` (or `return`) at the end of each section, and forgetting one is a compile error, not the silent fall-through of C or Java:

```csharp
int day = 3;
switch (day)
{
    case 1:
    case 7:
        Console.WriteLine("weekend-ish");
        break;
    case 3:
        Console.WriteLine("midweek");
        break;
    default:
        Console.WriteLine("other");
        break;
}
```

```text
midweek
```

Stacking `case 1:` and `case 7:` with nothing between them is allowed; that is the one kind of fall-through C# permits. Leave out a `break` after real code and you get error CS0163 ("Control cannot fall through").

Modern C# has a more compact **switch expression**, which is closer to Python's `match`. The sandbox cannot compile it:

```csharp
// local only
int day = 3;
string kind = day switch
{
    1 or 7 => "weekend-ish",
    3 => "midweek",
    _ => "other",
};
Console.WriteLine(kind);
```

```text
midweek
```

## 7. `null`

C#'s `null` plays the role of Python's `None`, and `NullReferenceException` is the C# version of "`AttributeError: 'NoneType' object has no attribute ...`". Reference types such as `string` and arrays can be `null`. Value types such as `int` cannot, unless you opt in with `int?`.

```csharp
string s = null;
Console.WriteLine(s == null);
Console.WriteLine(s?.Length);
Console.WriteLine(s?.Length ?? 0);
try
{
    Console.WriteLine(s.Length);
}
catch (NullReferenceException)
{
    Console.WriteLine("NullReferenceException");
}
```

```text
True

0
NullReferenceException
```

Read the middle two lines closely. `s?.Length` means "if `s` is not null, take `.Length`, otherwise the whole expression is `null`", and printing `null` shows an empty line. `?? 0` supplies a fallback value, like Python's `x or 0` but only for `null`, not for every falsy value.

In a new .NET 8 project the `Nullable` setting goes further: you mark variables that are *allowed* to be null with a `?`, and the compiler warns when you might dereference one that is not safe. The sandbox cannot compile this syntax:

```csharp
// local only
string name = null;          // warning CS8600 in a .NET 8 project
string? maybeName = null;    // fine: "may be null" is part of the type
Console.WriteLine(maybeName is null);
```

```text
True
```

## 8. A first look at value types and reference types

A variable of a **value type** (`int`, `double`, `bool`, `char`, `long`) *holds* the value; copying it copies the value. A variable of a **reference type** (`string`, arrays, and every class you define) holds a *reference* to an object; copying it copies the reference. Python behaves like the second case for everything, but `int` and `str` are immutable so you rarely notice. In C# you notice with arrays:

```csharp
int a = 1;
int b = a;
b = 2;
Console.WriteLine(a);

int[] xs = { 1, 2, 3 };
int[] ys = xs;
ys[0] = 99;
Console.WriteLine(xs[0]);
```

```text
1
99
```

Week 3 returns to this properly, with `struct` versus `class`.

## 9. Lab: run it yourself

Do these in order. They take about 30 minutes and each one lines up with something in the quiz.

1. **Your own project.** Create `Week1` as in section 1, replace `Program.cs` with the classic `Main` version, and run it. Then run `dotnet build` and find `Week1.dll`.
2. **Read a compiler error.** Add `int n = 5; n = "five";` inside `Main`, run `dotnet build`, and find the file, line, column and error code in the message. Fix it.
3. **Make overflow loud.** Run the `int.MaxValue + 1` example (the non-constant one). Then add `<CheckForOverflowUnderflow>true</CheckForOverflowUnderflow>` to your `.csproj` and run it again. What changed?
4. **Meet the sandbox.** Open the **sandbox** page on this site. Run the Hello World starter. Then paste in a program that prints `0.1 + 0.2`, `1 / 3.0` and `Math.Round(2.5)`, run it in the sandbox *and* locally, and write down every difference. Finally run `Console.WriteLine(1_000);` in both places and note what the sandbox prints.
5. **Use the input box.** Paste the `Name? Age?` program from section 5 into the sandbox, type `Ada` on the first line of the Input box and `36` on the second, and run it.

## 10. What runs where

| Feature | Sandbox (Mono, about C# 6/7) | Your machine (.NET 8) |
|---|---|---|
| String interpolation, `out var`, tuples, `?.`, `??` | yes | yes |
| Classic `Main`, `namespace { }`, `using System;` | yes | yes |
| Top-level statements, `string?`, switch expressions, records | **no** | yes |
| Digit separators like `1_000` | **avoid** (miscompiled) | yes |
| Exactly how a `double` prints | 15 significant digits | shortest round-trip text |

## 11. The quiz

Six questions, ten points each.

- **Questions 1 to 3 are code questions.** You edit C# in the browser. **Run tests** is practice: it compiles your code and runs the hidden tests, tells you which pass and why one failed, and saves nothing. **Submit** is graded and recorded. Seventy percent of the score comes from the tests; the other thirty comes from an AI review of code quality, scaled by how many tests pass, so an untouched starter scores zero.
- You write only the method. The class and its `Main` are provided, so **do not write a `Main` method**.
- If your code does not compile you will see the compiler's message with *your* line numbers. Fix the first error and run again.
- You can edit and resubmit as often as you like. Each attempt is kept and the latest counts.

Each code question hides one trap from this lesson. Before you type anything, ask yourself: *what type does my running total have?* *what happens to a fraction when both operands are `int`?* *which condition has to be checked first?*

Questions 4 to 6 are written answers graded against a rubric. Use what you saw in the labs rather than what you remember from Python.