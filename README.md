# Frequência de palavras com Map

O programa lê texto da entrada padrão e usa `HashMap.merge` para acumular contagens por termo. O relatório ordena por frequência decrescente e, em empates, pela ordem natural das strings em Java. Cada linha mostra contagem, percentual do texto inteiro e termo.

## Pares de palavras

Execute `java Frequencias.java --pares 5` para encontrar as cinco duplas mais frequentes. Em “café com café com pão”, o par “café com” aparece duas vezes entre quatro duplas. Os pares podem se sobrepor e nunca cruzam linhas. A pontuação separa palavras, sem reiniciar o par. O percentual usa o total de duplas.

## Execução

Use um JDK 17 ou superior. Execute na pasta do projeto.

```sh
java Frequencias.java --demo
java Frequencias.java 5
java Frequencias.java --test
```

No modo interativo, digite o texto em uma ou mais linhas e finalize com `:fim` em uma linha isolada. Também é possível enviar texto por um pipe.

```sh
printf 'Casa, casa e jardim. Jardim!\n' | java Frequencias.java 2
```

Nesse exemplo, `casa` e `jardim` aparecem duas vezes cada e correspondem a 40% dos cinco termos, individualmente. O limite padrão é 10 e pode variar entre 1 e 100.

## Como funciona e limites

- A normalização NFC agrupa grafias Unicode equivalentes e letras maiúsculas viram minúsculas. Acentos continuam significativos.
- Pontuação e hífens separam palavras. Números contam como termos e não há filtragem de palavras comuns.
- O processamento é incremental por linha. A memória cresce com a quantidade de termos distintos e o tamanho da maior linha. O ranking ordena todos os termos distintos antes de aplicar o limite.
- O programa usa a codificação padrão do ambiente. Prefira entrada e terminal em UTF-8.

O modo `--test` cobre contagem acumulada, entrada vazia, caracteres acentuados, desempates, porcentagens e limites. Qualquer falha encerra o processo com erro.

## Concordância de texto

Encontre expressões recorrentes, confira onde aparecem e observe o contexto de cada termo.

Baixe o repositório e abra [o painel local](concordancia/index.html) no navegador. O exemplo já vem preenchido. Cole um texto com quebras de linha. Em Ignorar, separe palavras por espaço. A busca de contexto aceita uma palavra ou expressão inteira. Use **Fixar referência**, altere os parâmetros e clique em **Analisar** para comparar os indicadores.

Até 20 mil palavras e 5000 expressões distintas. Os grupos não cruzam linhas nem palavras ignoradas. Posição é a contagem de palavras no texto original. O trecho exibe até três palavras de cada lado. A análise roda localmente e não altera a aplicação. Use dados fictícios. O CSV respeita a busca e a ordenação. O JSON inclui toda a entrada e os parâmetros.

Para testar o cálculo com Node.js 18 ou superior, execute `node --test concordancia/concordancia.test.cjs`.
