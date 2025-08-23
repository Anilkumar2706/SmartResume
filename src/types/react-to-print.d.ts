declare module 'react-to-print' {
  import { RefObject } from 'react';

  interface ReactToPrintProps {
    trigger: () => React.ReactElement;
    content: () => HTMLElement | null;
    onBeforePrint?: () => void;
    onAfterPrint?: () => void;
    removeAfterPrint?: boolean;
    copyStyles?: boolean;
    pageStyle?: string;
    bodyClass?: string;
  }

  export const useReactToPrint: (options: {
    content: () => HTMLElement | null;
    onBeforePrint?: () => void;
    onAfterPrint?: () => void;
    removeAfterPrint?: boolean;
    copyStyles?: boolean;
    pageStyle?: string;
    bodyClass?: string;
  }) => () => void;

  export default function ReactToPrint(props: ReactToPrintProps): React.ReactElement;
}