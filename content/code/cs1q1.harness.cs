// tests: small, zero, negative, large
internal class GraderMain : __GraderBase
{
    private static int Main()
    {
        RunTest("small", d => { long got = Solution.SumTo(5); d.Append("SumTo(5) returned " + got); return got == 15; });
        RunTest("zero", d => { long got = Solution.SumTo(0); d.Append("SumTo(0) returned " + got); return got == 0; });
        RunTest("negative", d => { long got = Solution.SumTo(-3); d.Append("SumTo(-3) returned " + got); return got == 0; });
        RunTest("large", d => { long got = Solution.SumTo(100000); d.Append("SumTo(100000) returned " + got); return got == 5000050000L; });
        return 0;
    }
}
