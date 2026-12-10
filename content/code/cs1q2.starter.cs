using System;

// This method is supposed to return the exact average of two ints,
// so Average(3, 4) should be 3.5. It has a bug. Fix it.
// Stretch: what if both arguments are close to 2,000,000,000?
// Do not write a Main method; the grader supplies its own.
public static class Solution
{
    public static double Average(int a, int b)
    {
        return (a + b) / 2;
    }
}
