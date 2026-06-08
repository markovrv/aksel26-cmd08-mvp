import { Component } from "react";

class ErrorBoundary extends Component {
	constructor(props) {
		super(props);
		this.state = { hasError: false, error: null };
	}

	static getDerivedStateFromError(error) {
		return { hasError: true, error };
	}

	componentDidCatch(error, errorInfo) {
		console.error("Error caught:", error, errorInfo);
	}

	render() {
		if (this.state.hasError) {
			return (
				<div
					style={{
						width: "100%",
						height: "100vh",
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
						background: "#1a1a2e",
						color: "white",
						flexDirection: "column",
						padding: "20px",
					}}
				>
					<h1 style={{ marginBottom: "20px" }}>Произошла ошибка</h1>
					<p style={{ maxWidth: "600px", textAlign: "center" }}>
						{this.state.error?.message || "Неизвестная ошибка"}
					</p>
					<button
						onClick={() => window.location.reload()}
						style={{
							marginTop: "20px",
							padding: "10px 20px",
							background: "#2E75B6",
							color: "white",
							border: "none",
							borderRadius: "8px",
							cursor: "pointer",
						}}
					>
						Перезагрузить
					</button>
				</div>
			);
		}

		return this.props.children;
	}
}

export default ErrorBoundary;
