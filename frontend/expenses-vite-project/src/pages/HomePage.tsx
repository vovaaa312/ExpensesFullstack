import { useNavigate } from 'react-router-dom';
import { Button, Container, Card } from 'react-bootstrap';

const HomePage = () => {
    const navigate = useNavigate();

    return (
        <Container className="text-center mt-5">
            <Card className="p-5 bg-light">
                <Card.Body>
                    <Card.Title as="h1">Welcome to Expense Tracker</Card.Title>
                    <Card.Text className="lead">
                        Manage your expenses and incomes easily with our application
                    </Card.Text>
                    <Button
                        variant="primary"
                        size="lg"
                        onClick={() => navigate('/expenses')}
                    >
                        Get Started
                    </Button>
                </Card.Body>
            </Card>
        </Container>
    );
};

export default HomePage;