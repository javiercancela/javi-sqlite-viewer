# Javi SQLite Viewer

A simple SQLite database viewer extension for Visual Studio Code. This extension allows you to open and view SQLite database files (.sqlite or .db) directly within VS Code, displaying tables and their data in an interactive webview panel.

## Features

- **Open SQLite Files**: Right-click on any `.sqlite` or `.db` file in the Explorer and select "Open in SQLite Viewer".
- **Table Listing**: View a list of all tables in the database on the sidebar.
- **Data Preview**: Click on a table to load and display its data in a tabular format (limited to 500 rows for performance).
- **Read-Only Mode**: Databases are opened in read-only mode to prevent accidental modifications.
- **VS Code Integration**: Seamlessly integrates with VS Code's theming and UI.

## Requirements

- Visual Studio Code version 1.116.0 or higher.
- SQLite database files (`.sqlite` or `.db` extensions).

## Installation

1. Download and install the extension (currently a personal extension by Javier Cancela).
2. Restart VS Code if necessary.

## Usage

1. Open a workspace in VS Code.
2. Locate a SQLite database file (`.sqlite` or `.db`) in the Explorer.
3. Right-click on the file and select **"Open in SQLite Viewer"**.
4. A new tab will open with the SQLite Viewer panel.
5. On the left sidebar, click on any table name to load and view its data in the main area.

## Extension Settings

This extension does not add any configurable settings at this time.

## Known Issues

- Large tables are limited to 500 rows for performance reasons.
- Only basic data viewing is supported; no editing or querying capabilities.

## Release Notes

### 0.0.1

Initial release of Javi SQLite Viewer.

- Basic SQLite file opening and table data viewing.
- Read-only access to prevent data corruption.

---

## Contributing

This is a personal project, but feedback is welcome.

## License

[MIT License](LICENSE) (assuming standard MIT; adjust if different).

**Enjoy viewing your SQLite databases in VS Code!**
