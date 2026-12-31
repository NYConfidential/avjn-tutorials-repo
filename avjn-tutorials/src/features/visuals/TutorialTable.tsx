import { VisualScroll } from "./VisualScroll";

export function TutorialTable({ label, columns, rows }: { label: string; columns: string[]; rows: (string | number)[][] }) {
    return (
        <VisualScroll label={label}>
            <table className="tutorial-visual-table" aria-label={label}>
                <thead>
                    <tr>
                        {columns.map((column, i) => (
                            <th key={i} scope="col">
                                {column}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows.map(([heading, ...cells], i) => (
                        <tr key={i}>
                            <th scope="row">{heading}</th>
                            {cells.map((cell, j) => (
                                <td key={j}>{cell}</td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </VisualScroll>
    );
}
