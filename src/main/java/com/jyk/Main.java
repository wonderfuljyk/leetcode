package com.jyk;

import com.jyk.generator.SolutionGenerator;
import com.jyk.model.Problem;
import com.jyk.pool.ProblemPool;
import com.jyk.selector.DailySelector;

import java.time.LocalDate;
import java.util.List;

/**
 * LeetCode Daily 5 — 每日随机刷 5 道题。
 *
 * <p>选题策略：
 * <ol>
 *   <li>Hot 100 困难 × 1</li>
 *   <li>Hot 100 简单/中等 × 3</li>
 *   <li>Top Interview 150 × 1</li>
 * </ol>
 *
 * @author best jyk
 */
public class Main {

    private static final String RESET  = "[0m";
    private static final String GREEN  = "[32m";
    private static final String YELLOW = "[33m";
    private static final String RED    = "[31m";
    private static final String CYAN   = "[36m";
    private static final String BOLD   = "[1m";
    private static final String MAGENTA = "[35m";

    public static void main(String[] args) throws Exception {
        printHeader();

        List<Problem> pool = ProblemPool.load();
        long hotCount = pool.stream().filter(Problem::isHot100).count();
        long topCount = pool.stream().filter(p -> !p.isHot100()).count();
        System.out.println("📚 题目池: " + pool.size() + " 道 (🔥 Hot 100: " + hotCount + " | ⭐ Top 150: " + topCount + ")");
        System.out.println();

        List<Problem> today = DailySelector.selectToday(pool);
        printTodayTable(today);

        System.out.println("📝 生成 Solution 模板...");
        System.out.println();
        SolutionGenerator.generate(today);

        System.out.println();
        System.out.println(CYAN + "✨ 完成！在 IDEA 中打开 solution 目录开始刷题吧！" + RESET);
        System.out.println("   💡 也可以打开 web/index.html 在浏览器中写代码");
    }

    private static void printHeader() {
        System.out.println();
        System.out.println(CYAN + BOLD + "╔══════════════════════════════════════════╗" + RESET);
        System.out.println(CYAN + BOLD + "║      🎯 LeetCode Daily 5               ║" + RESET);
        System.out.println(CYAN + BOLD + "╚══════════════════════════════════════════╝" + RESET);
        System.out.println("📅 日期: " + LocalDate.now());
        System.out.println();
    }

    private static void printTodayTable(List<Problem> today) {
        System.out.println("🔥 今日 " + today.size() + " 题:");
        System.out.println("┌──────┬────────────────────────────────────────────────┬──────────┬────────────────┬──────────────┐");
        System.out.println("│  #   │  题目 (中文)                                     │  难度     │  主题           │  来源         │");
        System.out.println("├──────┼────────────────────────────────────────────────┼──────────┼────────────────┼──────────────┤");

        for (int i = 0; i < today.size(); i++) {
            Problem p = today.get(i);
            String color = switch (p.difficulty()) {
                case "Easy"   -> GREEN;
                case "Medium" -> YELLOW;
                case "Hard"   -> RED;
                default       -> RESET;
            };
            String sourceIcon = p.isHot100() ? "🔥 Hot 100" : "⭐ Top 150";

            String title = p.titleCn();
            int maxLen = 44;
            if (title.length() > maxLen) {
                title = title.substring(0, maxLen - 1) + "…";
            }
            System.out.printf("│  %d   │  #%-4d %-42s │ %s%-8s%s │ %-14s │ %-12s │%n",
                i + 1, p.id(), title,
                color, p.difficulty(), RESET,
                p.topic(), sourceIcon);
        }

        System.out.println("└──────┴────────────────────────────────────────────────┴──────────┴────────────────┴──────────────┘");
        System.out.println();

        // URLs
        System.out.println("🔗 LeetCode 链接:");
        for (int i = 0; i < today.size(); i++) {
            Problem p = today.get(i);
            String sourceIcon = p.isHot100() ? "🔥" : "⭐";
            System.out.printf("  %d. %s %s%n", i + 1, sourceIcon, p.url());
        }
        System.out.println();
        System.out.println("🔗 力扣中文链接:");
        for (int i = 0; i < today.size(); i++) {
            Problem p = today.get(i);
            System.out.printf("  %d. %s%n", i + 1, p.urlCn());
        }
        System.out.println();
    }
}
