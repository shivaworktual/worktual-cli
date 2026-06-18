use std::env;
use std::io;

fn is_armstrong_number(number: u64) -> bool {
    let digits = number.to_string();
    let power = digits.len() as u32;

    let sum: u64 = digits
        .chars()
        .filter_map(|digit| digit.to_digit(10))
        .map(|digit| u64::from(digit).pow(power))
        .sum();

    sum == number
}

fn read_number() -> Result<u64, String> {
    if let Some(value) = env::args().nth(1) {
        return value
            .trim()
            .parse::<u64>()
            .map_err(|err| format!("invalid number '{value}': {err}"));
    }

    println!("Enter a number:");

    let mut input = String::new();
    io::stdin()
        .read_line(&mut input)
        .map_err(|err| format!("failed to read input: {err}"))?;

    input
        .trim()
        .parse::<u64>()
        .map_err(|err| format!("invalid number '{}': {err}", input.trim()))
}

fn main() {
    match read_number() {
        Ok(number) if is_armstrong_number(number) => {
            println!("{number} is an Armstrong number");
        }
        Ok(number) => {
            println!("{number} is not an Armstrong number");
        }
        Err(err) => {
            eprintln!("{err}");
            std::process::exit(1);
        }
    }
}
