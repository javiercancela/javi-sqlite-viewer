import * as vscode from 'vscode';
import Database from 'better-sqlite3';

export function activate(context: vscode.ExtensionContext) {
    let disposable = vscode.commands.registerCommand('sqlite-viewer.openFile', (uri: vscode.Uri) => {
        if (!uri) {
            vscode.window.showErrorMessage('No SQLite file selected.');
            return;
        }

        // Create the Webview Panel
        const panel = vscode.window.createWebviewPanel(
            'sqliteViewer',
            `SQLite Viewer: ${uri.fsPath.split(/[\\/]/).pop()}`,
            vscode.ViewColumn.One,
            { enableScripts: true, retainContextWhenHidden: true }
        );

        try {
            // Open DB in readonly mode
            const db = new Database(uri.fsPath, { readonly: true, fileMustExist: true });

            // Get all tables
            const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all() as { name: string }[];

            // Set initial HTML with table list
            panel.webview.html = getWebviewContent(tables.map(t => t.name));

            // Listen for messages from the Webview (when a user clicks a table)
            panel.webview.onDidReceiveMessage(
                message => {
                    switch (message.command) {
                        case 'loadTable':
                            try {
                                // Fetch all rows from the selected table (limit to 500 for safety)
                                const rows = db.prepare(`SELECT * FROM "${message.table}" LIMIT 500`).all();
                                panel.webview.postMessage({ command: 'renderData', table: message.table, data: rows });
                            } catch (err: any) {
                                vscode.window.showErrorMessage(`Failed to load table: ${err.message}`);
                            }
                            return;
                    }
                },
                undefined,
                context.subscriptions
            );

            // Clean up DB connection when the tab is closed
            panel.onDidDispose(() => {
                db.close();
            });

        } catch (error: any) {
            vscode.window.showErrorMessage(`Could not open database: ${error.message}`);
        }
    });

    context.subscriptions.push(disposable);
}

// Function to generate the HTML for the Webview
function getWebviewContent(tables: string[]) {
    return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>SQLite Viewer</title>
            <style>
                body { display: flex; height: 100vh; margin: 0; font-family: var(--vscode-font-family); color: var(--vscode-editor-foreground); background-color: var(--vscode-editor-background); }
                #sidebar { width: 250px; border-right: 1px solid var(--vscode-panel-border); overflow-y: auto; padding: 10px; background-color: var(--vscode-sideBar-background); }
                #main { flex-grow: 1; padding: 20px; overflow: auto; }
                ul { list-style-type: none; padding: 0; margin: 0; }
                li { padding: 8px; cursor: pointer; border-radius: 3px; }
                li:hover { background-color: var(--vscode-list-hoverBackground); }
                table { border-collapse: collapse; width: 100%; }
                th, td { border: 1px solid var(--vscode-panel-border); padding: 8px; text-align: left; }
                th { background-color: var(--vscode-editor-inactiveSelectionBackground); position: sticky; top: 0; }
            </style>
        </head>
        <body>
            <div id="sidebar">
                <h3>Tables</h3>
                <ul>
                    ${tables.map(table => `<li onclick="loadTable('${table}')">${table}</li>`).join('')}
                </ul>
            </div>
            <div id="main">
                <h2 id="table-title">Select a table to view data</h2>
                <div id="table-container"></div>
            </div>

            <script>
                const vscode = acquireVsCodeApi();

                function loadTable(tableName) {
                    document.getElementById('table-title').innerText = "Loading " + tableName + "...";
                    // Send message to extension host to fetch data
                    vscode.postMessage({ command: 'loadTable', table: tableName });
                }

                // Listen for messages back from the extension host
                window.addEventListener('message', event => {
                    const message = event.data;
                    if (message.command === 'renderData') {
                        document.getElementById('table-title').innerText = message.table;

                        const data = message.data;
                        if (data.length === 0) {
                            document.getElementById('table-container').innerHTML = '<p>Table is empty.</p>';
                            return;
                        }

                        // Generate HTML table dynamically
                        const columns = Object.keys(data[0]);
                        let html = '<table><thead><tr>';
                        columns.forEach(col => html += '<th>' + col + '</th>');
                        html += '</tr></thead><tbody>';

                        data.forEach(row => {
                            html += '<tr>';
                            columns.forEach(col => html += '<td>' + (row[col] !== null ? row[col] : '<em>NULL</em>') + '</td>');
                            html += '</tr>';
                        });

                        html += '</tbody></table>';
                        document.getElementById('table-container').innerHTML = html;
                    }
                });
            </script>
        </body>
        </html>
    `;
}