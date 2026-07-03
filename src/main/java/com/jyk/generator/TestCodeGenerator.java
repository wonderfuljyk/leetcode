package com.jyk.generator;

import java.util.*;
import java.util.regex.*;

/**
 * Parses test case strings and generates Java test code
 * that is written into the main method for local adjudication.
 */
public final class TestCodeGenerator {

    private TestCodeGenerator() {}

    public static String generateMainBody(String starterCode, String testCases) {
        if (testCases == null || testCases.isBlank()) {
            return "        System.out.println(\"暂无测试用例\");";
        }

        String methodName = extractMethodName(starterCode);

        String[] cases = testCases.split("\n");
        StringBuilder sb = new StringBuilder();
        sb.append("        System.out.println(\"=== 本地判题 ===\");\n");
        sb.append("        System.out.println();\n\n");

        int n = 0;
        for (String tc : cases) {
            if (tc.isBlank()) continue;
            n++;
            String code = generateOneCase(tc.trim(), methodName, n);
            if (code != null) sb.append(code);
        }

        sb.append("        System.out.println(\"=== 判题结束 ===\");\n");
        return sb.toString();
    }

    private static String extractMethodName(String starterCode) {
        if (starterCode == null) return "unknown";
        Pattern p = Pattern.compile("\\s+(\\w+)\\s*\\(");
        Matcher m = p.matcher(starterCode);
        return m.find() ? m.group(1) : null;
    }

    private static String generateOneCase(String tc, String methodName, int caseNum) {
        try {
            String clean = tc.replaceFirst("^示例\\d+[：:]\\s*", "");
            int arrow = clean.indexOf(" → ");
            if (arrow < 0) arrow = clean.indexOf("→");
            if (arrow < 0) {
                return "        // " + tc + "\n\n";
            }

            String inputPart = clean.substring(0, arrow).trim();
            String expectedPart = clean.substring(arrow + (clean.contains(" → ") ? 3 : 1)).trim();
            expectedPart = expectedPart.replaceAll("\\([^)]*\\)$", "").trim();

            List<VarDecl> inputs = parseInputs(inputPart);
            if (inputs.isEmpty()) return "        // " + tc + "\n\n";

            String expectedExpr = parseValue(expectedPart);

            StringBuilder sb = new StringBuilder();
            sb.append("        // ").append(tc).append("\n");
            sb.append("        {\n");
            for (VarDecl v : inputs) {
                sb.append("            ").append(v.toDeclaration()).append("\n");
            }
            String args = inputs.stream().map(v -> v.name).reduce((a, b) -> a + ", " + b).orElse("");
            String returnType = inferReturnType(inputs, expectedExpr);

            if ("void".equals(returnType)) {
                sb.append("            new Solution().").append(methodName).append("(").append(args).append(");\n");
                sb.append("            System.out.println(\"   已执行 示例").append(caseNum).append(" (void)\");\n");
            } else {
                sb.append("            ").append(returnType).append(" __result = ");
                sb.append("new Solution().").append(methodName).append("(").append(args).append(");\n");
                sb.append("            ").append(returnType).append(" __expected = ").append(expectedExpr).append(";\n");
                sb.append("            boolean __pass = ").append(compareExpr(returnType, expectedExpr)).append(";\n");
                sb.append("            System.out.println((__pass ? \"  ✅\" : \"  ❌\") + \" 示例").append(caseNum).append("\");\n");
                sb.append("            if (!__pass) {\n");
                sb.append("                System.out.println(\"    期望: \" + formatResult(__expected));\n");
                sb.append("                System.out.println(\"    实际: \" + formatResult(__result));\n");
                sb.append("            }\n");
            }
            sb.append("        }\n\n");
            return sb.toString();
        } catch (Exception e) {
            return "        // " + tc + " (解析失败: " + e.getMessage() + ")\n\n";
        }
    }

    private static String inferReturnType(List<VarDecl> inputs, String expectedExpr) {
        if (expectedExpr.startsWith("new int[]")) return "int[]";
        if (expectedExpr.startsWith("new int[][]")) return "int[][]";
        if (expectedExpr.startsWith("new char[][]")) return "char[][]";
        if (expectedExpr.startsWith("new String[]")) return "String[]";
        if (expectedExpr.startsWith("\"")) return "String";
        if (expectedExpr.equals("true") || expectedExpr.equals("false")) return "boolean";
        if (expectedExpr.startsWith("List.of")) return "var";
        try { Double.parseDouble(expectedExpr); return expectedExpr.contains(".") ? "double" : "int"; }
        catch (NumberFormatException e) { return "String"; }
    }

    private static String compareExpr(String type, String expectedExpr) {
        switch (type) {
            case "int": case "double": case "boolean":
                return "__result == __expected";
            case "int[]": case "String[]":
                return "java.util.Arrays.equals(__result, __expected)";
            case "int[][]": case "char[][]":
                return "java.util.Arrays.deepEquals(__result, __expected)";
            default:
                return "java.util.Objects.equals(__result, __expected)";
        }
    }

    // ── parsing helpers ──────────────────────────────────────────

    private static List<VarDecl> parseInputs(String inputPart) {
        List<VarDecl> vars = new ArrayList<>();
        for (String part : smartSplit(inputPart)) {
            int eq = part.indexOf('=');
            if (eq < 0) continue;
            vars.add(new VarDecl(part.substring(0, eq).trim(), part.substring(eq + 1).trim()));
        }
        return vars;
    }

    private static List<String> smartSplit(String s) {
        List<String> result = new ArrayList<>();
        int depth = 0, start = 0;
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c == '[' || c == '(') depth++;
            else if (c == ']' || c == ')') depth--;
            else if (c == ',' && depth == 0 && i + 1 < s.length() && s.charAt(i + 1) == ' ') {
                result.add(s.substring(start, i).trim());
                start = i + 2; i++;
            }
        }
        result.add(s.substring(start).trim());
        return result;
    }

    private static String parseValue(String value) {
        value = value.trim();
        if (value.equals("null") || value.equals("[]") || value.isEmpty()) return "null";
        if (value.equals("true") || value.equals("false")) return value;
        if (value.startsWith("[") && !value.startsWith("[[")) {
            return value.contains("\"") ? "new String[]" + value.replace('[', '{').replace(']', '}')
                                        : "new int[]" + value.replace('[', '{').replace(']', '}');
        }
        if (value.startsWith("[[")) {
            return value.contains("\"") ? "new char[][]" + value.replace('[', '{').replace(']', '}').replace('\"', '\'')
                                        : "new int[][]" + value.replace('[', '{').replace(']', '}');
        }
        if (value.startsWith("\"") && value.endsWith("\"")) return value;
        if (value.startsWith("List.of")) return value;
        try {
            Double.parseDouble(value);
            return value;
        } catch (NumberFormatException e) {
            return "\"" + value + "\"";
        }
    }

    // ── VarDecl ──────────────────────────────────────────────────

    private static class VarDecl {
        final String name, rawValue;
        VarDecl(String n, String v) { name = n; rawValue = v; }

        String toDeclaration() {
            String jv = parseValue(rawValue);
            String type;
            if (jv.startsWith("new int[]")) type = "int[]";
            else if (jv.startsWith("new int[][]")) type = "int[][]";
            else if (jv.startsWith("new char[][]")) type = "char[][]";
            else if (jv.startsWith("new String[]")) type = "String[]";
            else if (jv.equals("true") || jv.equals("false")) type = "boolean";
            else if (jv.startsWith("\"")) type = "String";
            else if (jv.startsWith("List.of")) type = "var";
            else if (jv.contains(".")) type = "double";
            else try { Integer.parseInt(jv); type = "int"; }
            catch (NumberFormatException e) { type = "String"; }
            return type + " " + name + " = " + jv + ";";
        }
    }
}
