import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props { children: ReactNode; source: string; }
interface State { failed: boolean; }

export class EditorErrorFallback extends Component<Props, State> {
  public state: State = { failed: false };
  public static getDerivedStateFromError(): State { return { failed: true }; }
  public componentDidCatch(_error: Error, _info: ErrorInfo): void { /* source remains recoverable below */ }
  public componentDidUpdate(previous: Props): void { if (previous.source !== this.props.source && this.state.failed) this.setState({ failed: false }); }
  public render(): ReactNode {
    if (!this.state.failed) return this.props.children;
    return <section className="editor-recovery" role="alert"><h3>Rich editor could not render this source</h3><p>Use Source mode to repair the Markdown. The document has not been saved or changed.</p><textarea aria-label="Recoverable Markdown source" readOnly value={this.props.source} /></section>;
  }
}
