// tests: plain_numbers, fizz, buzz, fizzbuzz
internal class GraderMain : __GraderBase
{
    private static bool ExpectBoth(System.Text.StringBuilder d, int a, string wantA, int b, string wantB)
    {
        string gotA = Solution.FizzBuzz(a);
        if (gotA != wantA) { d.Append("FizzBuzz(" + a + ") returned \"" + gotA + "\""); return false; }
        string gotB = Solution.FizzBuzz(b);
        if (gotB != wantB) { d.Append("FizzBuzz(" + b + ") returned \"" + gotB + "\""); return false; }
        d.Append("ok");
        return true;
    }

    private static int Main()
    {
        RunTest("plain_numbers", d => ExpectBoth(d, 1, "1", 14, "14"));
        RunTest("fizz", d => ExpectBoth(d, 3, "Fizz", 9, "Fizz"));
        RunTest("buzz", d => ExpectBoth(d, 5, "Buzz", 20, "Buzz"));
        RunTest("fizzbuzz", d => ExpectBoth(d, 15, "FizzBuzz", 45, "FizzBuzz"));
        return 0;
    }
}
