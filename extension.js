const vscode = require('vscode');

function activate(context) {
  console.log('🔍 Анализатор сложности активирован!');

  let command =
      vscode.commands.registerCommand('complexity.analyze', function() {
        const editor = vscode.window.activeTextEditor;

        if (!editor) {
          vscode.window.showWarningMessage('Открой файл с кодом!');
          return;
        }

        const text = editor.document.getText();
        const language = editor.document.languageId;

        const complexity = analyzeComplexity(text, language);
        showComplexityResult(complexity, language);
      });

  context.subscriptions.push(command);
}

function analyzeComplexity(code, language) {
  let patterns = [];

  if (language === 'javascript' || language === 'typescript') {
    patterns = [
      {pattern: /if\s*\(/g, weight: 1}, {pattern: /for\s*\(/g, weight: 2},
      {pattern: /while\s*\(/g, weight: 2}, {pattern: /catch\s*\(/g, weight: 1}
    ];
  } else if (language === 'cpp' || language === 'c') {
    patterns = [
      {pattern: /if\s*\(/g, weight: 1}, {pattern: /for\s*\(/g, weight: 2},
      {pattern: /while\s*\(/g, weight: 2}, {pattern: /switch\s*\(/g, weight: 2},
      {pattern: /case\s+/g, weight: 1}, {pattern: /catch\s*\(/g, weight: 1}
    ];
  }

  let score = 0;
  let counts = {};

  patterns.forEach(item => {
    const matches = code.match(item.pattern) || [];
    const name = item.pattern.toString().split('\\s*\\(')[0].replace(
        /^.*\/(\w+).*$/, '$1');
    counts[name] = matches.length;
    score += matches.length * item.weight;
  });

  return {score, counts, language};
}

function showComplexityResult(complexity, language) {
  let message = `📊 Сложность кода (${language}): ${complexity.score} баллов\n`;

  for (const [key, value] of Object.entries(complexity.counts)) {
    message += `${key}: ${value} `;
  }

  if (complexity.score > 15) {
    vscode.window.showWarningMessage('🔴 Высокая сложность! ' + message);
  } else if (complexity.score > 8) {
    vscode.window.showInformationMessage('🟡 Средняя сложность ' + message);
  } else {
    vscode.window.showInformationMessage('🟢 Низкая сложность ' + message);
  }
}

module.exports = {activate};