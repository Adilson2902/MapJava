import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.IOException;
import java.text.Normalizer;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Contador incremental para estudar Map.merge, classificação e tratamento de Unicode. */
public final class Frequencias {
    private static final Pattern TOKEN = Pattern.compile("[\\p{L}\\p{N}][\\p{L}\\p{N}\\p{M}]*");
    private final Map<String, Long> contagens = new HashMap<>();
    private long total;

    void adicionar(String linha) {
        String normalizada = Normalizer.normalize(linha.toLowerCase(Locale.ROOT), Normalizer.Form.NFC);
        Matcher tokens = TOKEN.matcher(normalizada);
        while (tokens.find()) {
            contagens.merge(tokens.group(), 1L, Long::sum);
            total++;
        }
    }

    List<Map.Entry<String, Long>> ranking(int limite) {
        if (limite < 1 || limite > 100)
            throw new IllegalArgumentException("O limite deve estar entre 1 e 100.");
        return contagens.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue(Comparator.reverseOrder())
                        .thenComparing(Map.Entry.comparingByKey()))
                .limit(limite)
                .map(Map.Entry::copyOf)
                .toList();
    }

    String resumo(int limite) {
        StringBuilder texto = new StringBuilder();
        texto.append("Total de termos: ").append(total)
                .append(" | Distintos: ").append(contagens.size()).append('\n');
        for (var par : ranking(limite)) {
            texto.append(String.format(Locale.forLanguageTag("pt-BR"), "%d\t%.1f%%\t%s%n",
                    par.getValue(), par.getValue() * 100.0 / total, par.getKey()));
        }
        return texto.toString();
    }

    static void verificar(boolean condicao, String caso) {
        if (!condicao) throw new AssertionError(caso);
    }

    static void testar() {
        Frequencias f = new Frequencias();
        verificar(f.ranking(3).isEmpty(), "vazio");
        f.adicionar("Ação, AÇÃO! cafe\u0301 café. 2027");
        f.adicionar("Java, java... JAVA e ação.");
        verificar(f.total == 10, "contagem acumulada");
        verificar(f.contagens.size() == 5, "termos distintos");
        verificar(f.contagens.get("café") == 2L, "normalização NFC");
        verificar(f.ranking(1).equals(List.of(Map.entry("ação", 3L))), "limite e desempate");
        verificar(f.resumo(3).contains("30,0%"), "porcentagem");
        var antes = f.ranking(1);
        f.adicionar("ação");
        verificar(antes.get(0).getValue() == 3L, "resultado independente");
        f.adicionar(".,! ? --");
        verificar(f.total == 11, "pontuação ignorada");
        for (int limite : List.of(0,101)) {
            try { f.ranking(limite); throw new AssertionError("limite inválido"); }
            catch (IllegalArgumentException esperado) { /* rejeição esperada */ }
        }
        System.out.println("10 verificações concluídas.");
    }

    public static void main(String[] args) throws IOException {
        if (args.length == 1 && args[0].equals("--test")) { testar(); return; }
        Frequencias f = new Frequencias();
        if (args.length == 1 && args[0].equals("--demo")) {
            f.adicionar("Código com café. Café com Java. Java com código!");
            System.out.print(f.resumo(10));
            return;
        }
        int limite;
        try {
            limite = args.length == 0 ? 10 : Integer.parseInt(args[0]);
            if (args.length > 1 || limite < 1 || limite > 100) throw new NumberFormatException();
        } catch (NumberFormatException erro) {
            System.err.println("Uso: java Frequencias.java [1..100 | --demo | --test]");
            System.exit(2);
            return;
        }
        if (System.console() != null) System.err.println("Digite o texto e encerre com uma linha contendo apenas :fim.");
        try (BufferedReader entrada = new BufferedReader(new InputStreamReader(System.in))) {
            String linha;
            while ((linha = entrada.readLine()) != null && !linha.equals(":fim")) f.adicionar(linha);
        }
        System.out.print(f.resumo(limite));
    }
}
