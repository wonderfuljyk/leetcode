package com.jyk.generator;

import com.jyk.model.Problem;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

public final class SolutionGenerator {

    private static final String OUTPUT_DIR = "src/main/java/com/jyk/solution";
    private static final String IMPORT_BLOCK = """
        import java.util.*;

        """;

    private SolutionGenerator() {}

    public static void generate(List<Problem> problems) throws IOException {
        Path dir = Paths.get(OUTPUT_DIR);
        Files.createDirectories(dir);

        for (Problem p : problems) {
            String className = "Solution" + p.id();
            Path file = dir.resolve(className + ".java");
            Files.writeString(file, template(p, className));
            System.out.println("  ✓ Generated: " + file);
        }
    }

    private static String template(Problem p, String className) {
        String sourceLabel = p.isHot100() ? "🔥 Hot 100" : "⭐ Top Interview 150";
        String indentedCode = p.starterCode().lines()
            .map(line -> "    " + line)
            .reduce((a, b) -> a + "\n" + b)
            .orElse("    // TODO: Implement your solution here");

        String testComment = p.testCases().lines()
            .map(line -> "     " + line)
            .reduce((a, b) -> a + "\n" + b)
            .orElse("");

        // Generate test runner code
        boolean isClassDesign = p.starterCode().trim().startsWith("class ");
        String testBody;
        if (isClassDesign) {
            testBody = "        System.out.println(\"=== 本题为设计题，请参考 LeetCode 页面测试 ===\");\n"
                + "        // " + p.testCases().replace("\n", "\n        // ");
        } else {
            String generated = TestCodeGenerator.generateMainBody(p.starterCode(), p.testCases());
            testBody = generated.isEmpty() ?
                "        System.out.println(\"请参考 JavaDoc 中的测试用例\");" : generated;
        }

        return String.format("""
            package com.jyk.solution;

            %s/**
             * <a href="%s">LeetCode #%d — %s</a>
             * <p>
             * %s
             * <p>
             * 💡 思路: %s
             * <p>
             * 测试用例:
             *%s
             * <p>
             * Difficulty: %s | Topic: %s | Source: %s
             */
            public class %s {
            %s

                // ===== 判题辅助: 直接运行 main 即可自测 =====

                public static void main(String[] args) {
            %s
                }

                private static String formatResult(Object o) {
                    if (o == null) return "null";
                    if (o instanceof int[] a) return java.util.Arrays.toString(a);
                    if (o instanceof String[] a) return java.util.Arrays.toString(a);
                    if (o instanceof int[][] a) return java.util.Arrays.deepToString(a);
                    if (o instanceof char[][] a) {
                        var sb = new StringBuilder("[");
                        for (int i = 0; i < a.length; i++) {
                            if (i > 0) sb.append(", ");
                            sb.append(java.util.Arrays.toString(a[i]));
                        }
                        return sb.append("]").toString();
                    }
                    if (o instanceof List<?> l) return l.toString();
                    return o.toString();
                }
            }
            """,
            isClassDesign ? "" : IMPORT_BLOCK,
            p.urlCn(), p.id(), p.titleCn(),
            p.descriptionCn(),
            p.hint() != null && !p.hint().isBlank() ? p.hint() : "暂无提示",
            testComment,
            p.difficulty(), p.topic(), sourceLabel,
            className, indentedCode, testBody);
    }
}
