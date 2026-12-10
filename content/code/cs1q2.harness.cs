// tests: exact_half, even_sum, negatives, no_overflow
internal class GraderMain : __GraderBase
{
    private static int Main()
    {
        RunTest("exact_half", d => { double got = Solution.Average(3, 4); d.Append("Average(3, 4) returned " + got); return got == 3.5; });
        RunTest("even_sum", d => { double got = Solution.Average(4, 6); d.Append("Average(4, 6) returned " + got); return got == 5.0; });
        RunTest("negatives", d => { double got = Solution.Average(-3, -4); d.Append("Average(-3, -4) returned " + got); return got == -3.5; });
        RunTest("no_overflow", d => { double got = Solution.Average(2000000000, 2000000000); d.Append("Average(2000000000, 2000000000) returned " + got); return got == 2000000000.0; });
        return 0;
    }
}
