import type { FileSystemNode } from '../types/fileSystem';

export const initialFileSystem: FileSystemNode[] = [
  {
    id: '1',
    name: 'src',
    type: 'folder',
    isExpanded: true,
    children: [
      {
        id: '2',
        name: 'components',
        type: 'folder',
        isExpanded: false,
        children: [
          {
            id: '3',
            name: 'Button.tsx',
            type: 'file',
          },
        ],
      },
      {
        id: '4',
        name: 'App.tsx',
        type: 'file',
      },
    ],
  },
  {
    id: '5',
    name: 'package.json',
    type: 'file',
  },
];

export const initialContents: Record<string, string> = {
  '3': 'export const Button = () => {\n  return <button>Click me</button>;\n};\n',
  '4': 'import { Button } from "./components/Button";\n\nexport const App = () => {\n  return (\n    <div>\n      <Button />\n    </div>\n  );\n};\n',
  '5': '{\n  "name": "storebox-app",\n  "version": "0.0.0"\n}\n',
};
