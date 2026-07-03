package com.jyk.generator;

import com.jyk.model.Problem;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

/**
 * Generates Java solution template files for selected problems.
 */
public final class SolutionGenerator {

    private static final String OUTPUT_DIR = "src/main/java/com/jyk/solution";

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

        return String.format("""
            package com.jyk.solution;

            /**
             * <a href="%s">LeetCode #%d — %s</a>
             * <p>
             * %s
             * <p>
             * 测试用例:
             *%s
             * <p>
             * Difficulty: %s | Topic: %s | Source: %s
             */
            public class %s {
            %s

                public static void main(String[] args) {
                    // TODO: 在这里编写测试
                    // 参考上方 JavaDoc 中的测试用例
                }
            }
            """, p.urlCn(), p.id(), p.titleCn(),
            p.descriptionCn(),
            testComment,
            p.difficulty(), p.topic(), sourceLabel,
            className, indentedCode);
    }
}
